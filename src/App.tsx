import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { InstitutionsPage } from './pages/institutions/InstitutionsPage'
import { SquarePage } from './pages/causes/SquarePage'
import { StyleguidePage } from './pages/styleguide/StyleguidePage'
import { WelcomePage } from './pages/welcome/WelcomePage'
import worldStyles from './pages/world/WorldPage.module.css'
import { Footer } from './ui/Footer'
import { ToastContainer } from './ui/ToastContainer'
import { TopNav } from './ui/TopNav'
import { useWorld } from './world/store'

// The map's geography is most of the app's weight, so it only loads with the map.
const WorldPage = lazy(() => import('./pages/world/WorldPage').then((m) => ({ default: m.WorldPage })))

function WorldLoading() {
  return (
    <main className={worldStyles.page}>
      <p className={worldStyles.loading} role="status">
        Lighting up the map…
      </p>
    </main>
  )
}

/** Keeps the query, so `?demo` stays in the URL. */
function Redirect({ to }: { to: string }) {
  const { search } = useLocation()
  return <Navigate to={{ pathname: to, search }} replace />
}

/** Every screen needs a profile; without one every route lands on /welcome. */
function ProfileLayout() {
  const me = useWorld((s) => s.me)
  if (!me) return <Redirect to="/welcome" />
  return (
    <>
      <TopNav />
      <Outlet />
    </>
  )
}

export function App() {
  const hasProfile = useWorld((s) => s.me !== null)
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/welcome" element={hasProfile ? <Redirect to="/causes" /> : <WelcomePage />} />
        <Route element={<ProfileLayout />}>
          <Route path="/causes" element={<SquarePage />} />
          <Route path="/institutions" element={<InstitutionsPage />} />
          {/* Older addresses land on the board of causes. */}
          <Route path="/square" element={<Redirect to="/causes" />} />
          <Route path="/office" element={<Redirect to="/causes" />} />
          <Route
            path="/world"
            element={
              <Suspense fallback={<WorldLoading />}>
                <WorldPage />
              </Suspense>
            }
          />
        </Route>
        {/* Dev page, reachable without a profile so the theme can be checked any time. */}
        <Route path="/styleguide" element={<StyleguidePage />} />
        <Route path="*" element={<Redirect to={hasProfile ? '/causes' : '/welcome'} />} />
      </Routes>
      <Footer />
      <ToastContainer />
    </BrowserRouter>
  )
}
