import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from './components/theme/ThemeProvider'
import { ModalManager } from './components/modals/ModalManager'
import './index.css'
import { NuqsAdapter } from 'nuqs/adapters/react'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NuqsAdapter>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <App />
        <ModalManager />
      </ThemeProvider>
    </NuqsAdapter>
  </StrictMode>,
)
