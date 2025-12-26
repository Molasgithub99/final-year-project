
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet marker issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const NearHealthCareView = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [healthCenters, setHealthCenters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lon: longitude });

        const cacheKey = `health_centers_${latitude.toFixed(2)}_${longitude.toFixed(2)}`;
        const cached = localStorage.getItem(cacheKey);

        if (cached) {
          const parsed = JSON.parse(cached);
          parsed.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
          setHealthCenters(parsed);
        } else {
          setLoading(true);

          const radius = 10000; // Increased radius to 10km for better coverage
          const overpassQuery = `
            [out:json];
            (
              node["amenity"="hospital"](around:${radius},${latitude},${longitude});
              node["amenity"="clinic"](around:${radius},${latitude},${longitude});
              node["healthcare"="hospital"](around:${radius},${latitude},${longitude});
              node["healthcare"="clinic"](around:${radius},${latitude},${longitude});
              node["healthcare"="centre"](around:${radius},${latitude},${longitude});
              way["amenity"="hospital"](around:${radius},${latitude},${longitude});
              way["amenity"="clinic"](around:${radius},${latitude},${longitude});
              way["healthcare"="hospital"](around:${radius},${latitude},${longitude});
              way["healthcare"="clinic"](around:${radius},${latitude},${longitude});
              way["healthcare"="centre"](around:${radius},${latitude},${longitude});
            );
            out center body;
          `;

          try {
            const response = await fetch('https://overpass-api.de/api/interpreter', {
              method: 'POST',
              body: overpassQuery,
            });
            const json = await response.json();

            const centers = json.elements
              .filter((el) => {
                // Filter out facilities without proper names or coordinates
                if (!el.tags || !el.tags.name || el.tags.name.trim() === '') return false;
                
                // Get coordinates (for ways, use center coordinates)
                const lat = el.lat || (el.center && el.center.lat);
                const lon = el.lon || (el.center && el.center.lon);
                
                if (!lat || !lon) return false;

                // Focus on hospitals and health centers only
                const amenity = el.tags.amenity;
                const healthcare = el.tags.healthcare;
                
                return (
                  amenity === 'hospital' || 
                  amenity === 'clinic' ||
                  healthcare === 'hospital' ||
                  healthcare === 'clinic' ||
                  healthcare === 'centre'
                );
              })
              .map((el) => {
                // Get coordinates (for ways, use center coordinates)
                const lat = el.lat || (el.center && el.center.lat);
                const lon = el.lon || (el.center && el.center.lon);
                
                const distance = getDistanceFromLatLonInKm(latitude, longitude, lat, lon).toFixed(2);
                
                // Determine facility type
                let facilityType = 'Health Center';
                if (el.tags.amenity === 'hospital' || el.tags.healthcare === 'hospital') {
                  facilityType = 'Hospital';
                } else if (el.tags.amenity === 'clinic' || el.tags.healthcare === 'clinic') {
                  facilityType = 'Clinic';
                }
                
                return {
                  id: el.id,
                  name: el.tags.name.trim(),
                  lat: lat,
                  lon: lon,
                  type: facilityType,
                  distance,
                  phone: el.tags.phone || null,
                  website: el.tags.website || null,
                };
              })
              .filter((center) => parseFloat(center.distance) <= 15); // Limit to 15km radius

            // Remove duplicates based on name and close proximity
            const uniqueCenters = centers.filter((center, index, self) => {
              return index === self.findIndex((c) => 
                c.name.toLowerCase() === center.name.toLowerCase() &&
                Math.abs(parseFloat(c.distance) - parseFloat(center.distance)) < 0.1
              );
            });

            uniqueCenters.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
            
            // Limit to top 20 closest facilities
            const limitedCenters = uniqueCenters.slice(0, 20);
            
            setHealthCenters(limitedCenters);
            localStorage.setItem(cacheKey, JSON.stringify(limitedCenters));
          } catch (err) {
            console.error(err);
            setError('Failed to load nearby health centers.');
          } finally {
            setLoading(false);
          }
        }
      },
      () => {
        setError('Permission denied or unable to get location');
      }
    );
  }, []);

  function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  return (
    <div className="p-2">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-800">Nearby Hospitals & Health Centers</h2>
        <p className="text-sm text-gray-600">
          {healthCenters.length > 0 && `Found ${healthCenters.length} facilities within 15km`}
        </p>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}
      
      {loading && (
        <div className="flex justify-center items-center my-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
          <p className="ml-2 text-gray-600">Loading nearby healthcare facilities...</p>
        </div>
      )}

      {userLocation && !loading && (
        <>
          <MapContainer
            center={[userLocation.lat, userLocation.lon]}
            zoom={12}
            scrollWheelZoom={true}
            style={{ height: '400px', width: '100%', marginBottom: '20px' }}
            className="border rounded-lg shadow"
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[userLocation.lat, userLocation.lon]}>
              <Popup>
                <div className="text-center">
                  <strong>📍 Your Location</strong>
                </div>
              </Popup>
            </Marker>

            {healthCenters.map((place) => {
              const googleMapsLink = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lon}&destination=${place.lat},${place.lon}`;
              return (
                <Marker key={place.id} position={[place.lat, place.lon]}>
                  <Popup>
                    <div className="min-w-48">
                      <strong className="text-lg">{place.name}</strong>
                      <br />
                      <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mt-1">
                        {place.type}
                      </span>
                      <br />
                      <span className="text-sm text-gray-600">
                        📍 {place.distance} km away
                      </span>
                      {place.phone && (
                        <>
                          <br />
                          <span className="text-sm text-gray-600">📞 {place.phone}</span>
                        </>
                      )}
                      <br />
                      <a
                        href={googleMapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 bg-blue-200 text-white text-sm px-3 py-1 rounded hover:bg-blue-400 no-underline"
                      >
                        Get Directions
                      </a>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>

          <div className="max-h-80 overflow-y-auto border rounded-lg bg-white shadow">
            <div className="p-4">
              <h3 className="font-semibold text-gray-800 mb-3">Healthcare Facilities List</h3>
              {healthCenters.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No healthcare facilities found in your area.</p>
              ) : (
                healthCenters.map((place, index) => {
                  const googleMapsLink = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lon}&destination=${place.lat},${place.lon}`;
                  return (
                    <div key={place.id} className="mb-4 pb-3 border-b border-gray-200 last:border-b-0">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-gray-800 flex-1 pr-2">
                          {index + 1}. {place.name}
                        </h4>
                        <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded whitespace-nowrap">
                          {place.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        📍 Distance: {place.distance} km
                      </p>
                      {place.phone && (
                        <p className="text-sm text-gray-600 mb-2">
                          📞 {place.phone}
                        </p>
                      )}
                      <a
                        href={googleMapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-600 text-white text-sm px-3 py-1 rounded hover:bg-blue-700 no-underline"
                      >
                        Get Directions
                      </a>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NearHealthCareView;
