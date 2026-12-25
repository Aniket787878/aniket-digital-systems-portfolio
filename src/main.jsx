import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-ext-600.css' // the rupee sign
import '@fontsource/archivo/latin-500.css'
import '@fontsource/archivo/latin-600.css'
/* Base sheet first, page sheets after: App imports the page sheets, and a
   later sheet wins every specificity tie. Reverse these two and page
   overrides silently do nothing. */
import './index.css'
import App from './App.jsx'
import { captureLanding } from './leadExtras.js'

/* Before the first render, so the landing page and its UTM tags are
   the ones the visit arrived with (sent with any lead, leadExtras.js). */
captureLanding()

/* A tab left open across a new release asks for page files that are gone.
   Load the new release instead of a blank page, once, not in a loop. */
window.addEventListener('vite:preloadError', (event) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('reloaded')) < 20000) return
    sessionStorage.setItem('reloaded', Date.now())
  } catch { return }
  event.preventDefault()
  window.location.reload()
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
