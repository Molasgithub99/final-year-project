const BASE_URL = 'http://localhost:5000/api';

export async function registerUser(data) {
  try {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const responseData = await res.json();
    if (!res.ok) {
      throw new Error(responseData.message || 'Registration failed');
    }
    return responseData; // Should return { token, user }
  } catch (err) {
    console.error('Register API error:', err);
    throw err;
  }
}

export async function loginUser(data) {
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const responseData = await res.json();
    if (!res.ok) {
      throw new Error(responseData.message || 'Login failed');
    }
    return responseData; // Should return { token, user }
  } catch (err) {
    console.error('Login API error:', err);
    throw err;
  }
}

export async function verifyToken(token) {
  try {
    const res = await fetch(`${BASE_URL}/auth/verify`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const responseData = await res.json();
    if (!res.ok) {
      throw new Error(responseData.message || 'Invalid token');
    }
    return responseData; // Should return { user }
  } catch (err) {
    console.error('Verify token API error:', err);
    throw err;
  }
}