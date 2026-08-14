export const API_URL = 'http://10.45.84.128:5000/api/v1';

let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
};

export const getAuthToken = () => {
  return authToken;
};

export const cacheToken = async (token) => {
  authToken = token;
};

export const getCachedToken = async () => {
  return authToken;
};

export const clearCachedToken = async () => {
  authToken = null;
};

export const apiFetch = async (endpoint, options = {}, passedToken = null) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  const token = passedToken || authToken;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || 'API Request Failed');
  }
  return json;
};

