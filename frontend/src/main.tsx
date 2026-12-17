import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { prepareDemo } from './demo/mode'
import { reloadOnActivationLink, takeActivationToken } from './features/auth/activation-token'

const initialActivationToken = takeActivationToken(
  window.location,
  window.history
)
reloadOnActivationLink(window)

const container = document.getElementById('root')

if (!container) {
  throw new Error('Elemento raiz da aplicação não encontrado.')
}

const root = createRoot(container)

void prepareDemo().then(() => root.render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App initialActivationToken={initialActivationToken} />
    </BrowserRouter>
  </StrictMode>
))
