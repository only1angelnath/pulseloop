
import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import JoinPage from './pages/JoinPage'
import MemberPage from './pages/MemberPage'

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Homepage */}
        <Route path="/" element={<HomePage />} />

        {/* Join PulseLoop */}
        <Route path="/join" element={<JoinPage />} />

        {/* Individual member profile */}
        <Route path="/member" element={<MemberPage />} />

        {/* Keep compatibility with existing member links */}
        <Route path="/members/:id" element={<MemberPage />} />

        {/* Unknown routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

function NotFound() {
  return (
    <main className="min-h-screen bg-[#F0E3CE] dark:bg-[#111827] text-[#252B25] dark:text-white flex items-center justify-center px-5">
      <div className="text-center">
        <h1 className="text-5xl font-bold">404</h1>
        <p className="mt-3 text-sm text-[#77766C] dark:text-[#B8BECA]">
          This page doesn't exist.
        </p>
        <a
          href="/"
          className="inline-flex mt-7 rounded-full bg-[#315BFF] px-6 py-3 text-white text-sm font-bold"
        >
          Back home
        </a>
      </div>
    </main>
  )
}

export default App
