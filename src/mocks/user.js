import { FaSignInAlt } from "react-icons/fa"
import { PiUserPlusFill } from "react-icons/pi"
import { HiOutlineLogout } from "react-icons/hi"
import { MdAdminPanelSettings } from "react-icons/md"

const ACCOUNT_MENU = [
    {
        id: 1,
        name: 'Iniciar Sesión',
        icon: FaSignInAlt,
        type: 'login',
        auth: false
    },
    {
        id: 2,
        name: 'Registrarse',
        icon: PiUserPlusFill,
        type: 'register',
        auth: false
    },
    {
        id: 3,
        name: 'Panel',
        icon: MdAdminPanelSettings,
        type: 'admin',
        auth: true,
        adminOnly: true
    },
    {
        id: 4,
        name: 'Cerrar sesión',
        icon: HiOutlineLogout,
        type: 'logout',
        auth: true
    },
]

export default ACCOUNT_MENU
