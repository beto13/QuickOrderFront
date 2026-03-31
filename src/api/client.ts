import axios from 'axios'

// axios.create crea una instancia con configuración base.
// Todas las llamadas que hagan `import client from './client'` usan esta config.
const client = axios.create({
  baseURL: '/api',                           // el proxy de vite.config.ts lo redirige a localhost:8080
  headers: { 'Content-Type': 'application/json' },
})

export default client
