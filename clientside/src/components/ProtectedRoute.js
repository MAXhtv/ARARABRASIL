
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, adminOnly = false }) {
    const token = sessionStorage.getItem('token')

    let user = null

    try {
        user = JSON.parse(sessionStorage.getItem('user'))
    } catch {
        user = null
    }

    if (!token || !user) {
        return <Navigate to="/login" replace />
    }

    if (adminOnly && user.role !== 'admin') {
        return <Navigate to="/" replace />
    }

    return children
}

export default ProtectedRoute
