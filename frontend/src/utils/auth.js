// Utility function to get auth headers
// Using custom header due to proxy stripping Authorization header
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { 'X-Auth-Token': token } : {};
};

export default getAuthHeaders;