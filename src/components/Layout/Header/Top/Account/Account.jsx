import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FaAngleDown } from "react-icons/fa"
import { FaUserCircle } from "react-icons/fa"

import AccountMenu from "./AccountMenu"
import AnimatedUnderline from '../../AnimatedUnderline'
import ACCOUNT_MENU from '../../../../../mocks/user'
import AuthModal from '../../../../Content/Auth/AuthModal'
import useAuth from '@/hooks/useAuth'

const Account = () => {

    // .............................
    const { user, logout } = useAuth()
    const location = useLocation()

    // useNavigate permite modificar la URL o el state de navegacion sin recargar
    // la pagina. Aqui se usa para limpiar el aviso de autenticacion requerida.
    const navigate = useNavigate()
    const [authType, setAuthType] = useState(null)
    const [dropdownOpen, setDropdownOpen] = useState(false)

    const label = user?.name || 'Mi cuenta'

    // Si hay una ruta protegida y no hay sesion activa redirige al usuario con state.authRequired
    const needsLogin = location.state?.authRequired && !user
    //El componente fuerza la apertura del modal de login.
    const requiredAuthType = needsLogin && 'login'

    const visibleAuthType = authType || requiredAuthType

    // .............................
    const MENU_ITEMS = ACCOUNT_MENU.filter(item => {
        if (item.auth !== Boolean(user)) return false
        if (item.adminOnly && user?.role !== 'admin') return false
        return true
    })

    // .............................
    const handleMenuAction = (type) => {
        setDropdownOpen(false)
        if (type === 'logout') {
            logout()
            return
        }
        if (type === 'admin') {
            navigate('/admin')
            return
        }
        setAuthType(type)
    }

    // Cierra el modal de autenticacion.
    // Tambien limpia location.state.authRequired cuando el modal se habia abierto
    // por una redireccion desde una ruta protegida; asi evita que el login vuelva
    // a abrirse automaticamente al cerrar el modal.
    const closeAuth = () => {
        setAuthType(null)
        if (location.state?.authRequired) {
            navigate(location.pathname, { replace: true, state: null })
        }
    }


    return (
        <>
            <div
                className="
                    relative flex items-center
                    h-full
                    group/account
                "
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                onMouseEnter={() => setDropdownOpen(true)}
                onMouseLeave={() => setDropdownOpen(false)}
            >
                <button
                    type="button"
                    className="flex h-full cursor-pointer items-center text-current"
                    onClick={() => setDropdownOpen((open) => !open)}
                >
                    <FaUserCircle className="mr-2" size={20} />
                    <span className="max-w-32 truncate sm:max-w-none">{label}</span>

                    <FaAngleDown className={`
                        ml-1 transition-transform duration-200 group-hover/account:rotate-180
                        ${dropdownOpen ? 'rotate-180' : ''}
                    `}/>
                </button>

                <AccountMenu
                    items={MENU_ITEMS}
                    onOpenAuth={handleMenuAction}
                    open={dropdownOpen}
                />

                <AnimatedUnderline
                    colorClass="bg-accent-nav"
                    triggerClass="group-hover/account:w-full"
                />
            </div>

            {visibleAuthType && (
                <AuthModal
                    type={visibleAuthType}
                    onClose={closeAuth}
                    onChangeType={(type) => setAuthType(type)}
                    authRequired={!!requiredAuthType}
                />
            )}
        </>
    )
}

export default Account
