
import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import LoadingScreen from './components/LoadingScreen'

import HomePage from './pages/HomePage'
import MemberPage from './pages/MemberPage'

function App() {
  return (
    <>
      <LoadingScreen />

      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/members/:id" element={<MemberPage />} />
      </Routes>
    </>
  )
}

export default App
