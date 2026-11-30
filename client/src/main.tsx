import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'

// O CSS global precisa vir antes do App: assim o CSS dos componentes (importado
// pelo App) vem depois e consegue sobrescrever o tema do PrimeReact.
import 'primereact/resources/themes/bootstrap4-light-blue/theme.css'  // Tema
import 'primereact/resources/primereact.min.css'                      // Core CSS
import 'primeicons/primeicons.css'                                    // Ícones
import 'primeflex/primeflex.css'                                      // Utilitários de layout (flex, grid, margens...)
import './index.css'
import './theme.css'                                                  // Paleta do projeto aplicada nos componentes PrimeReact

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
