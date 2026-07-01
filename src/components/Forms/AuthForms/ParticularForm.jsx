import { useState } from "react"

import { Form } from "@/components/UI/coss/form"
import { Field, FieldError, FieldLabel } from "@/components/UI/coss/field"
import { Fieldset, FieldsetLegend } from "@/components/UI/coss/fieldset"
import { Input } from "@/components/UI/coss/input"
import { Button } from "@/components/UI/coss/button"
import { Separator } from "@/components/UI/coss/separator"

// ............................................................................
import PasswordRequirements from "@/components/Forms/AuthForms/PasswordRequirements"
import useUser from "@/hooks/useUser"
import {
    isStrongPassword,
    isValidEmail,
    isValidExternalCif,
    isValidPhone,
} from "@/components/Forms/AuthForms/authValidation"

// ............................................................................
const ParticularForm = () => {

    // .............................
    const { addExternalUser } = useUser()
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
    const validateCif = (value) => {
        const normalizedValue = value.trim().toUpperCase()
        return !normalizedValue || isValidExternalCif(normalizedValue)
            ? ""
            : "Formato no válido"
    }

    // .............................
    const validateEmail = (value) => {
        return !value.trim() || isValidEmail(value)
            ? ""
            : "Formato no válido"
    }

    // .............................
    const validatePhone = (value) => {
        return !value.trim() || isValidPhone(value)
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
            data.cif = data.cif.trim().toUpperCase()
            data.phone = data.phone.trim()
            const nextWarnings = {
                cif: validateCif(data.cif),
                email: validateEmail(data.email),
                phone: validatePhone(data.phone),
                password: validatePassword(data.password),
            }
            setWarnings(nextWarnings)

            if (Object.values(nextWarnings).some(Boolean)) {
                alert("Revisa los campos marcados antes de registrarte.")
                return
            }

            await addExternalUser(data)
            alert("Usuario registrado: " + data.name)
        } catch (error) {
            // Error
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
            <Fieldset className="flex w-full flex-col gap-6">
                <FieldsetLegend>Datos personales</FieldsetLegend>

                <div className="
                    flex items-start gap-x-4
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
                        <FieldError>Debes introducir tu nombre.</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel>
                            CIF/DNI/NIE <span className="text-destructive-foreground">*</span>
                        </FieldLabel>
                        <Input
                            name="cif"
                            placeholder="Ej. B123456789"
                            type="text"
                            size="lg"
                            maxLength={9}
                            onBlur={(event) => setFieldWarning("cif", validateCif(event.target.value))}
                            onChange={(event) => {
                                if (warnings.cif) {
                                    setFieldWarning("cif", validateCif(event.target.value))
                                }
                            }}
                            required
                        />
                        <FieldError>Debes introducir tu CIF o DNI.</FieldError>
                        {warnings.cif && (
                            <p className="text-[11px] leading-none text-red-600">{warnings.cif}</p>
                        )}
                    </Field>
                </div>

                <Field>
                    <FieldLabel>
                        Dirección <span className="text-destructive-foreground">*</span>
                    </FieldLabel>
                    <Input
                        name="address"
                        placeholder="Ej. Calle Principal, 18"
                        type="text"
                        size="lg"
                        required
                    />
                    <FieldError>Es obligatorio introducir una dirección válida.</FieldError>
                </Field>

                <Field>
                    <FieldLabel>
                        Teléfono <span className="text-destructive-foreground">*</span>
                    </FieldLabel>
                    <Input
                        name="phone"
                        placeholder="Ej. 123456789"
                        type="text"
                        size="lg"
                        inputMode="numeric"
                        maxLength={9}
                        pattern="\d{9}"
                        onBlur={(event) => setFieldWarning("phone", validatePhone(event.target.value))}
                        onChange={(event) => {
                            if (warnings.phone) {
                                setFieldWarning("phone", validatePhone(event.target.value))
                            }
                        }}
                        required
                    />
                    <FieldError>Es obligatorio introducir tu número de teléfono</FieldError>
                    {warnings.phone && (
                        <p className="text-[11px] leading-none text-red-600">{warnings.phone}</p>
                    )}
                </Field>
            </Fieldset>

            <Separator />
            
            <Fieldset className="flex w-full flex-col gap-6">
                <FieldsetLegend>Datos de la cuenta</FieldsetLegend>

                <Field>
                    <FieldLabel>
                        Email <span className="text-destructive-foreground">*</span>
                    </FieldLabel>
                    <Input
                        name="email"
                        placeholder="correo@email.es"
                        type="email"
                        size="lg"
                        onBlur={(event) => setFieldWarning("email", validateEmail(event.target.value))}
                        onChange={(event) => {
                            if (warnings.email) {
                                setFieldWarning("email", validateEmail(event.target.value))
                            }
                        }}
                        required
                    />
                    <FieldError>Debe introducir un correo electrónico válido.</FieldError>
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
            </Fieldset>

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

export default ParticularForm
