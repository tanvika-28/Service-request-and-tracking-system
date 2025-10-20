// Save token
export const saveToken = (token) => localStorage.setItem('token', token);

// Get token
export const getToken = () => localStorage.getItem('token');

// Remove token
export const removeToken = () => localStorage.removeItem('token');
