import React from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './dark-theme.css'
import { initializeTheme } from './theme'
import Bootstrap from './Bootstrap'

initializeTheme()

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element was not found')

createRoot(rootElement).render(
  <React.StrictMode>
    <Bootstrap />
  </React.StrictMode>,
)
