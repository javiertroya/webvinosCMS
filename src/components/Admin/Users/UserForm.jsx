import { useState } from 'react'

import { Button } from '@/components/UI/coss/button'
import { Input } from '@/components/UI/coss/input'

// ............................................................................
const FIELD = ({ label, children }) => (
    <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-[#374151]">{label}</span>
        {children}
    </label>
)

// ............................................................................
const UserForm = ({ mode = 'create', user, onSubmit, onCancel }) => {
    const isEdit = mode === 'edit'
    const [userType, setUserType] = useState(user?.role === 'external' ? 'external' : 'upct')
    const [isAdmin, setIsAdmin] = useState(user?.role === 'admin')
    const [isApproved, setIsApproved] = useState(user?.is_approved ?? true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState(null)

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError(null)
        setSubmitting(true)

        try {
            const data = Object.fromEntries(new FormData(event.target))
            data.user_type = userType
            data.is_approved = isApproved

            if (isEdit && !data.password) {
                delete data.password
            }

            if (userType === 'upct') {
                data.is_admin = isAdmin
                delete data.address
                delete data.phone
            } else {
                delete data.is_admin
            }

            await onSubmit(data)
        } catch (err) {
            setError(err.message || `No se pudo ${isEdit ? 'actualizar' : 'crear'} el usuario.`)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
            {/* Tipo de usuario */}
            <div>
                <p className="mb-2 text-sm font-semibold text-[#374151]">Tipo de usuario</p>
                <div className="flex gap-2">
                    <Button
                        type="button"
                        size="sm"
                        variant={userType === 'upct' ? 'default' : 'outline'}
                        onClick={() => setUserType('upct')}
                    >
                        UPCT
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant={userType === 'external' ? 'default' : 'outline'}
                        onClick={() => setUserType('external')}
                    >
                        Externo
                    </Button>
                </div>
            </div>

            {/* Campos comunes */}
            <div className="grid gap-4 sm:grid-cols-2">
                <FIELD label="Nombre">
                    <Input name="name" required defaultValue={user?.name ?? ''} placeholder="Nombre completo" />
                </FIELD>
                <FIELD label="CIF / DNI">
                    <Input name="cif" required defaultValue={user?.cif ?? ''} placeholder="12345678A" />
                </FIELD>
            </div>

            <FIELD label="Email">
                <Input
                    name="email"
                    type="email"
                    required
                    defaultValue={user?.email ?? ''}
                    placeholder={userType === 'upct' ? 'usuario@upct.es' : 'usuario@email.com'}
                />
            </FIELD>

            <FIELD label={isEdit ? 'Nueva contraseña' : 'Contraseña'}>
                <Input
                    name="password"
                    type="password"
                    required={!isEdit}
                    placeholder={isEdit ? 'Dejar vacío para mantener la actual' : 'Contraseña inicial'}
                />
            </FIELD>

            {/* Campos exclusivos externos */}
            {userType === 'external' && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <FIELD label="Dirección">
                        <Input name="address" required defaultValue={user?.address ?? ''} placeholder="Calle, número, ciudad" />
                    </FIELD>
                    <FIELD label="Teléfono">
                        <Input name="phone" required defaultValue={user?.phone ?? ''} placeholder="600 000 000" />
                    </FIELD>
                </div>
            )}

            {/* Admin toggle para UPCT */}
            {userType === 'upct' && (
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#dcdfea] p-3">
                    <input
                        type="checkbox"
                        checked={isAdmin}
                        onChange={(e) => setIsAdmin(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300"
                    />
                    <div>
                        <p className="text-sm font-semibold text-[#111827]">Administrador</p>
                        <p className="text-xs text-[#6b7280]">Tiene acceso completo al panel de administración</p>
                    </div>
                </label>
            )}

            {isEdit && (
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#dcdfea] p-3">
                    <input
                        type="checkbox"
                        checked={isApproved}
                        onChange={(e) => setIsApproved(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300"
                    />
                    <div>
                        <p className="text-sm font-semibold text-[#111827]">Usuario aprobado</p>
                        <p className="text-xs text-[#6b7280]">Puede iniciar sesión en la plataforma</p>
                    </div>
                </label>
            )}

            {error && (
                <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
            )}

            <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
                    Cancelar
                </Button>
                <Button type="submit" loading={submitting}>
                    {isEdit ? 'Guardar cambios' : 'Crear usuario'}
                </Button>
            </div>
        </form>
    )
}

export default UserForm
