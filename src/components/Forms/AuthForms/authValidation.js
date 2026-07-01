export const getPasswordChecks = (password) => ({
    minLength: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
})

export const isStrongPassword = (password) => {
    const checks = getPasswordChecks(password)
    return Object.values(checks).every(Boolean)
}

export const isUpctEmail = (email) => /^[^\s@]+@upct\.es$/i.test(email.trim())

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

export const isValidDniNie = (value) => {
    const normalized = value.trim().toUpperCase()
    return /^(\d{8}[A-Z]|[XYZ]\d{7}[A-Z])$/.test(normalized)
}

export const isValidExternalCif = (value) => {
    const normalized = value.trim().toUpperCase()
    return /^(\d{8}[A-Z]|[A-Z]\d{7}[A-Z0-9])$/.test(normalized)
}

export const isValidPhone = (value) => /^\d{9}$/.test(value.trim())
