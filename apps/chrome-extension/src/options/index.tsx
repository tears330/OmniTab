import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import Options from './Options'

import '../assets/styles/index.css'

const container = document.getElementById('root')
if (container) {
  const root = createRoot(container)
  root.render(
    <StrictMode>
      <Options />
    </StrictMode>,
  )
}
