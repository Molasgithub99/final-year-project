import React from 'react';
import resourcesData from '../data/ResourceData';

const ResourcesView = () => (
  <div className="flex-1 overflow-y-auto p-4 sm:p-6">
    <h2 className="text-xl sm:text-2xl font-bold text-green-800 mb-4 sm:mb-6">Malaria Information Resources</h2>
    
    {/* Responsive grid: single column on small screens, 2 columns on medium and up */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
      {resourcesData.map((resource, index) => (
        <div key={index} className="border rounded-lg p-3 sm:p-4 hover:shadow-md transition-shadow bg-white">
          <h3 className="text-base sm:text-lg font-semibold text-green-700 mb-2">{resource.title}</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-2 sm:mb-3">{resource.description}</p>
          <a 
            href={resource.link} 
            className="text-green-600 hover:underline font-medium inline-flex items-center text-sm sm:text-base"
          >
            Access Resource
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 sm:h-4 sm:w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      ))}
    </div>
    
    <div className="mt-6 sm:mt-8 p-3 sm:p-4 bg-green-50 rounded-lg border border-green-200">
      <h3 className="text-base sm:text-lg font-semibold text-green-800 mb-2">Emergency Information</h3>
      <p className="text-sm sm:text-base text-gray-700 mb-2">If you suspect you or someone else has malaria and are exhibiting severe symptoms, please seek immediate medical attention.</p>
      <div className="bg-white p-2 sm:p-3 rounded border border-green-200 inline-block">
        <span className="text-sm sm:text-base font-semibold">General medical emergency : </span>
        <span className="text-sm sm:text-base text-red-600 font-semibold">116</span>
      </div>
    </div>
  </div>
);

export default ResourcesView;
