import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { SquarePage } from './pages/square/SquarePage'
import { StyleguidePage } from './pages/styleguide/StyleguidePage'
import { WelcomePage } from './pages/welcome/WelcomePage'
import { WorldPage } from './pages/world/WorldPage'
import { NudgeCard } from './touches/NudgeCard'
import { ToastContainer } from './ui/ToastContainer'
import { TopNav } from './ui/TopNav'
import { useWorld } from './world/store'

/** Square and World need a profile; without one every route lands on /welcome. */
function ProfileLayout() {
  const me = useWorld((s) => s.me)
  if (!me) return <Navigate to="/welcome" replace />
  return (
    <>
      <TopNav />
      <Outlet />
      <NudgeCard />
    </>
  )
}

export function App() {
  const hasProfile = useWorld((s) => s.me !== null)
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/welcome" element={hasProfile ? <Navigate to="/square" replace /> : <WelcomePage />} />
        <Route element={<ProfileLayout />}>
          <Route path="/square" element={<SquarePage />} />
          <Route path="/world" element={<WorldPage />} />
        </Route>
        {/* Dev page, reachable without a profile so the theme can be checked any time. */}
        <Route path="/styleguide" element={<StyleguidePage />} />
        <Route path="*" element={<Navigate to={hasProfile ? '/square' : '/welcome'} replace />} />
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  )
}
