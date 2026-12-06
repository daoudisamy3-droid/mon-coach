import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { Secours } from './composants/Secours'
import './style.css'

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <Secours>
      <App />
    </Secours>
  </StrictMode>,
)
