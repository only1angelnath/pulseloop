
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import MemberPage from './pages/MemberPage'

function App() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/members/:id" element={<MemberPage />} />
      </Routes>
    </div>
  )
}

export default App
