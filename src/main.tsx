import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// StrictMode activa advertencias extra de React en desarrollo (no afecta producción).
// createRoot es la API moderna de React 18 para montar la app en el DOM.
// El '!' después de getElementById le dice a TypeScript: "confío que este elemento existe"
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
