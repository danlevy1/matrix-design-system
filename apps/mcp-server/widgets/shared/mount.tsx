import '@matrix/react/styles.css'
import './global.css'
import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'

export function mount(App: ComponentType) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
