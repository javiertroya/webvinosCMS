import { get, post, setAuthTokens } from './api'

// ..............................
export const loginUser = async (credentials) => {
    const response = await post('/auth/login', credentials)
    setAuthTokens(response)
    return response
}

// ..............................
export const getCurrentUser = async () => {
    return await get('/auth/me')
}

// ..............................
export const createExternalUser = async (data) => {
    return await post('/auth/register/external', data)
}

// ..............................
export const createUpctUser = async (data) => {
    return await post('/auth/register/upct', data)
}

// ..............................
export default {
    loginUser,
    getCurrentUser,
    createExternalUser,
    createUpctUser,
}
