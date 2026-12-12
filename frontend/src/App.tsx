
import { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'

import Navbar from './components/Navbar'
import LoadingScreen from './components/LoadingScreen'

import HomePage from './pages/HomePage'
import JoinPage from './pages/JoinPage'
import MembersPage from './pages/MembersPage'
import MemberPage from './pages/MemberPage'
import DashboardPage from './pages/DashboardPage'

function App() {
  const location = useLocation()
  const [loading, setLoading] = useState(true)

  const isDashboard = location.pathname === '/dashboard'

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  if (loading) {
    return <LoadingScreen />
  }

  return (
    <>
      {!isDashboard && <Navbar />}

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
