import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Pagar from './pages/Pagar'
import Admin from './pages/Admin'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
    return (
        <BrowserRouter>
        <Navbar/>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/pagar" element={<ProtectedRoute><Pagar /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute adminOnly={true}> <Admin/></ProtectedRoute>} />
            </Routes>
        </BrowserRouter>
    )
}

export default App