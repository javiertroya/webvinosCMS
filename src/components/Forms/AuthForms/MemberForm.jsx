import { useState } from "react"

import { Form } from "@/components/UI/coss/form"
import { Field, FieldError, FieldLabel } from "@/components/UI/coss/field"
import { Input } from "@/components/UI/coss/input"
import { Button } from "@/components/UI/coss/button"

// ............................................................................
import PasswordRequirements from "@/components/Forms/AuthForms/PasswordRequirements"
import useUser from "@/hooks/useUser"
import {
    isStrongPassword,
    isUpctEmail,
    isValidDniNie,
} from "@/components/Forms/AuthForms/authValidation"

const MemberForm = () => {

    // .............................
    const { addUpctUser } = useUser()
    const [password, setPassword] = useState("")
    const [warnings, setWarnings] = useState({})

    // .............................
    const setFieldWarning = (field, message) => {
        setWarnings((currentWarnings) => ({
            ...currentWarnings,
            [field]: message,
        }))
    }

    // .............................
    const validateDniNie = (value) => {
        const normalizedValue = value.trim().toUpperCase()
        return !normalizedValue || isValidDniNie(normalizedValue)
            ? ""
            : "Formato no válido"
    }

    // .............................
    const validateEmail = (value) => {
        return !value.trim() || isUpctEmail(value)
            ? ""
            : "Formato no válido"
    }

    // .............................
    const validatePassword = (value) => {
        return !value || isStrongPassword(value)
            ? ""
            : "Formato no válido"
    }

    // .............................
    const formSubmit = async (e) => {
        try {
            e.preventDefault()
            const data = Object.fromEntries(new FormData(e.target))
            const dniNie = data.dni_nie.trim().toUpperCase()
            const nextWarnings = {
                dni_nie: validateDniNie(data.dni_nie),
                email: validateEmail(data.email),
                password: validatePassword(data.password),
            }
            setWarnings(nextWarnings)

            if (Object.values(nextWarnings).some(Boolean)) {
                alert("Revisa los campos marcados antes de registrarte.")
                return
            }

            data.cif = dniNie
            delete data.dni_nie
            data.is_admin = false

            await addUpctUser(data)
            alert("Usuario registrado: " + data.name)
        } catch (error) {
            alert("Error al registrar el usuario: " + error.message)
        }
    }

    // .............................
    return (
        <Form
            onSubmit={formSubmit}
            className="
                px-6 py-5 space-y-4
        ">
            <Field>
                <FieldLabel>
                    Nombre <span className="text-destructive-foreground">*</span>
                </FieldLabel>
                <Input
                    name="name"
                    placeholder="Ej. Juan García"
                    type="text"
                    size="lg"
                    required
                />
                <FieldError>Es obligatorio introducir tu nombre.</FieldError>
            </Field>

            <Field>
                <FieldLabel>
                    DNI / NIE <span className="text-destructive-foreground">*</span>
                </FieldLabel>
                <Input
                    name="dni_nie"
                    placeholder="Ej. 12345678A"
                    type="text"
                    size="lg"
                    maxLength={9}
                    onBlur={(event) => setFieldWarning("dni_nie", validateDniNie(event.target.value))}
                    onChange={(event) => {
                        if (warnings.dni_nie) {
                            setFieldWarning("dni_nie", validateDniNie(event.target.value))
                        }
                    }}
                    required
                />
                <FieldError>Debes introducir un DNI o NIE válido.</FieldError>
                {warnings.dni_nie && (
                    <p className="text-[11px] leading-none text-red-600">{warnings.dni_nie}</p>
                )}
            </Field>

            <Field>
                <FieldLabel>
                    Email <span className="text-destructive-foreground">*</span>
                </FieldLabel>
                <Input
                    name="email"
                    placeholder="correo@upct.es"
                    type="email"
                    size="lg"
                    pattern="^[^\s@]+@upct\.es$"
                    onBlur={(event) => setFieldWarning("email", validateEmail(event.target.value))}
                    onChange={(event) => {
                        if (warnings.email) {
                            setFieldWarning("email", validateEmail(event.target.value))
                        }
                    }}
                    required
                />
                <FieldError>Su correo electrónico debe ser de la UPCT</FieldError>
                {warnings.email && (
                    <p className="text-[11px] leading-none text-red-600">{warnings.email}</p>
                )}
            </Field>

            <Field>
                <FieldLabel>
                    Contraseña <span className="text-destructive-foreground">*</span>
                </FieldLabel>
                <Input
                    name="password"
                    placeholder="••••••••"
                    type="password"
                    size="lg"
                    value={password}
                    onBlur={(event) => setFieldWarning("password", validatePassword(event.target.value))}
                    onChange={(event) => {
                        setPassword(event.target.value)
                        if (warnings.password) {
                            setFieldWarning("password", validatePassword(event.target.value))
                        }
                    }}
                    required
                />
                <FieldError>Es obligatorio introducir la contraseña</FieldError>
                {warnings.password && (
                    <p className="text-[11px] leading-none text-red-600">{warnings.password}</p>
                )}
                <PasswordRequirements password={password} />
            </Field>

            <Button
                type="submit"
                size="xl"
                className="w-full
            ">
                Registrarse
            </Button>
        </Form>
    )
}

export default MemberForm
