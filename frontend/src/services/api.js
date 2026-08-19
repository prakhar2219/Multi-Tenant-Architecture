let rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
if (rawApiUrl.endsWith('/')) {
  rawApiUrl = rawApiUrl.slice(0, -1);
}
if (!rawApiUrl.endsWith('/api/v1')) {
  rawApiUrl = `${rawApiUrl}/api/v1`;
}
export const API_URL = rawApiUrl;
