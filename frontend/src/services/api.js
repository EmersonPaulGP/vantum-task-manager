import axios from 'axios';

// Creamos una instancia de Axios apuntando a nuestro backend
const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
});

// Interceptor: Antes de que cualquier petición salga, verificamos si hay token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            // Si hay token, lo metemos en los Headers (Zero Trust)
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;