import { useState, useCallback } from 'react'

// ............................................................................
import { createExternalUser, createUpctUser } from '../services/user_service'

// ............................................................................
const useUser = () => {

    // ..............................
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // ..............................
    const addExternalUser = useCallback(async (data) => {
        setLoading(true)
        setError(null)

        try {
            return await createExternalUser(data)
        } catch (err) {
            setError(err.message || 'Error al registrar el usuario externo')
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    // ..............................
    const addUpctUser = useCallback(async (data) => {
        setLoading(true)
        setError(null)

        try {
            return await createUpctUser(data)
        } catch (err) {
            setError(err.message || 'Error al registrar el usuario UPCT')
            throw err
        } finally {
            setLoading(false)
        }
    }, [])

    // ..............................
    const clearError = useCallback(() => setError(null), [])

    // ..............................
    return {
        loading,
        error,

        addExternalUser,
        addUpctUser,

        clearError,

        isLoading: loading,
        hasError: error !== null,
    }
}

export default useUser
