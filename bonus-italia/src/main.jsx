import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { categoryFromPath } from './seo.js'

const container = document.getElementById('root')
const category = categoryFromPath(window.location.pathname)
const app = (
  <StrictMode>
    <App initialCategory={category} />
  </StrictMode>
)

// In produzione l'HTML è già prerenderizzato: lo si "idrata" invece di rigenerarlo.
// Se l'hosting ha servito il file di un'altra pagina (fallback SPA), si renderizza da zero.
if (container.dataset.page === category) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
