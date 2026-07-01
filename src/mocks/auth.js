import LoginForm from "../components/Forms/AuthForms/LoginForm"
import RegisterForm from "../components/Forms/AuthForms/RegisterForm"

const AUTH = {
    login: {
        title: "Iniciar Sesión",
        description: "Accede a tu cuenta de usuario.",
        Form: LoginForm,
        footer: {
            title: "¿No tienes cuenta?",
            description: "Regístrate",
            changeType: 'register'
        }
    },
    register: {
        title: "Crear cuenta",
        description: "Regístrate para crear tu cuenta.",
        Form: RegisterForm,
        footer: {
            title: "¿Ya tienes cuenta?",
            description: "Inicia sesión",
            changeType: 'login'
        }
    }
}

export default AUTH