import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import './app/globals.css'
import { LanguageProvider } from './lib/i18n'
import { ToastProvider } from './component/Toast'
import AppRoutes from './app/routes'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Skips framer-motion movement for visitors who ask their OS to reduce motion. */}
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <LanguageProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </LanguageProvider>
    </BrowserRouter>
    </MotionConfig>
  </StrictMode>
)
