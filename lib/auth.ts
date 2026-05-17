export const setToken = (token: string) => {
  if (typeof window !== 'undefined') localStorage.setItem('admin_token', token);
};
export const getToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('admin_token');
};
export const removeToken = () => {
  if (typeof window !== 'undefined') localStorage.removeItem('admin_token');
};
export const isAuthenticated = () => {
  return typeof window !== 'undefined' && !!getToken();
};