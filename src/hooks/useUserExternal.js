import { useState, useCallback } from 'react'

// ............................................................................
// Importación de los servicios
import { createExternalUser } from '../services/user_service'

// ............................................................................
const useUserExternal = () => {

    // ..............................
    // Estados.
    const [userExternals, setUserExternals] = useState([])
    const [selectedUserExternal, setSelectedUserExternal] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // ..............................
    // Crear un nuevo usuario externo
    const addUserExternal = useCallback(async (data) => {
        setLoading(true)
        setError(null)

        try {
            const newParticularUser = await createExternalUser(data)
            setUserExternals(prev => [newParticularUser, ...prev])
            return newParticularUser
        } catch (err) {
            setError(err.message || 'Error al registrar el usuario')
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    // ..............................
    const clearError = useCallback(() => setError(null), [])

    const reset = useCallback(() => {
        setUserExternals([])
        setSelectedUserExternal(null)
        setLoading(false)
        setError(null)
    }, [])

    // ..............................
    return {
        userExternals,
        selectedUserExternal,
        loading,
        error,

        addUserExternal,

        clearError,
        reset,

        hasUserExternals: userExternals.length > 0,
        isLoading: loading,
        hasError: error !== null,
    }
}

export default useUserExternal
