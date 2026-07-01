import { Navigate, Outlet, useLocation } from 'react-router-dom'

import useAuth from '@/hooks/useAuth'

const RequireRole = ({ roles = [], children }) => {
    const { user, loading } = useAuth()
    const location = useLocation()

    if (loading) {
        return null
    }

    if (!user) {
        return (
            <Navigate
                to="/"
                replace
                state={{ authRequired: true, from: location }}
            />
        )
    }

    if (roles.length > 0 && !roles.includes(user.role)) {
        return <Navigate to="/" replace />
    }

    return children ?? <Outlet />
}

export default RequireRole
