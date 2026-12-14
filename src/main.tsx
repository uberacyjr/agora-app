import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/700.css'
import '@fontsource/source-sans-3/400.css'
import '@fontsource/source-sans-3/600.css'
import './theme/global.css'
import { App } from './App'
import { startDemo } from './touches/demo'
import { startNudges } from './touches/nudges'
import { startIncomingReactions } from './touches/reactions'
import { DEMO } from './world/demo'
import { startSimulation } from './world/store'

startSimulation()
if (DEMO) {
  startDemo()
} else {
  startIncomingReactions()
  startNudges()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
