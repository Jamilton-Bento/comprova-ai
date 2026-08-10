import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:3333/api',
});

api.interceptors.request.use((config) => {
  // Procura o token na chave padrão ou na chave fallback
  const token = localStorage.getItem('@SaasAuth:token') || localStorage.getItem('@comprova:token');
  
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});