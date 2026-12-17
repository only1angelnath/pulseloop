import { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'

import Navbar from './components/Navbar'
import LoadingScreen from './components/LoadingScreen'
import NetworkSwitch from './components/NetworkSwitch'
import { API_BASE_URL } from './services/api'

import HomePage from './pages/HomePage'
import JoinPage from './pages/JoinPage'
import MembersPage from './pages/MembersPage'
import MemberPage from './pages/MemberPage'
import DashboardPage from './pages/DashboardPage'

// The splash is a welcome, not a gate. It shows:
//  - only on the home page (never on a deep link such as /member?path=...),
//  - only once per browser session,
//  - for at least SPLASH_MIN_MS (so it does not flash), and
//  - until the API answers, or SPLASH_MAX_MS at the most.
// The routes render underneath from the first moment, so their own data
// requests start at once instead of after the splash.
const SPLASH_KEY = 'pulseloop-splash-seen'
const SPLASH_MIN_MS = 500
const SPLASH_MAX_MS = 1200

function splashWanted(pathname: string): boolean {
  if (pathname !== '/') return false
  try {
    return sessionStorage.getItem(SPLASH_KEY) !== '1'
  } catch {
    // Storage blocked (private mode, strict settings): skip the splash.
    return false
  }
}

function App() {
  const location = useLocation()
  const [showSplash, setShowSplash] = useState(() => splashWanted(location.pathname))

  const isDashboard = location.pathname === '/dashboard'

  useEffect(() => {
    if (!showSplash) return

    try {
      sessionStorage.setItem(SPLASH_KEY, '1')
    } catch {
      // Not fatal: the splash may show again on the next load.
    }

    const controller = new AbortController()
    let cancelled = false
    let minDone = false
    let apiDone = false

    const finish = () => {
      if (!cancelled && minDone && apiDone) setShowSplash(false)
    }

    const minTimer = setTimeout(() => {
      minDone = true
      finish()
    }, SPLASH_MIN_MS)

    // Hard stop: a slow or unreachable API must never hold the page back.
    const maxTimer = setTimeout(() => {
      minDone = true
      apiDone = true
      finish()
    }, SPLASH_MAX_MS)

    fetch(`${API_BASE_URL}/healthz`, { signal: controller.signal })
      .catch(() => {
        // Unreachable API: the pages show their own error states.
      })
      .finally(() => {
        apiDone = true
        finish()
      })

    return () => {
      cancelled = true
      controller.abort()
      clearTimeout(minTimer)
      clearTimeout(maxTimer)
    }
  }, [showSplash])

  return (
    <>
      <AnimatePresence>{showSplash && <LoadingScreen key="splash" />}</AnimatePresence>

      {!isDashboard && <Navbar />}
      {!isDashboard && <NetworkSwitch />}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/members" element={<MembersPage />} />
        <Route path="/member" element={<MemberPage />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0E3CE] px-5 text-[#252B25] dark:bg-[#111827] dark:text-white">
      <div className="text-center">
        <h1 className="text-5xl font-bold">404</h1>

        <p className="mt-3 text-sm text-[#77766C] dark:text-[#B8BECA]">
          This page doesn't exist.
        </p>

        <a
          href="/"
          className="mt-7 inline-flex rounded-full bg-[#315BFF] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#2448E8]"
        >
          Back home
        </a>
      </div>
    </main>
  )
}

export default App