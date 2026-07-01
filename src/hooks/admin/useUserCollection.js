import { useCallback, useEffect, useState } from 'react'

import { toastManager } from '@/components/UI/coss/toast'
import useConfirm from '@/hooks/admin/useConfirm'
import {
    approveAdminUser,
    createAdminExternalUser,
    createAdminUpctUser,
    deleteAdminUser,
    getAdminUsers,
    toggleAdminUser,
    updateAdminUser,
} from '@/services/admin_user_service'

// ............................................................................
const useUserCollection = () => {
    const [items, setItems] = useState([])
    const [total, setTotal] = useState(0)
    const [pages, setPages] = useState(1)
    const [counts, setCounts] = useState({ all: 0, upct: 0, external: 0, pending: 0 })
    const [loading, setLoading] = useState(false)
    const [formMode, setFormMode] = useState(null)
    const [selectedItem, setSelectedItem] = useState(null)
    const [filter, _setFilter] = useState('all')
    const [search, _setSearch] = useState('')
    const [page, setPage] = useState(1)
    const { confirm, confirmProps } = useConfirm()

    const setFilter = (val) => { _setFilter(val); setPage(1) }
    const setSearch = (val) => { _setSearch(val); setPage(1) }

    const load = useCallback(async () => {
        setLoading(true)
        try {
            const data = await getAdminUsers({ page, limit: 8, filter, search })

            setItems(data.items ?? [])
            setTotal(data.total ?? 0)
            setPages(data.pages ?? 1)
            setCounts(data.counts ?? { all: 0, upct: 0, external: 0, pending: 0 })
        } catch {
            toastManager.add({ title: 'Error', description: 'No se pudo cargar la lista de usuarios.', type: 'error' })
        } finally {
            setLoading(false)
        }
    }, [page, filter, search])

    useEffect(() => { load() }, [load])

    const openCreate = () => {
        setSelectedItem(null)
        setFormMode('create')
    }
    const openEdit = (item) => {
        setSelectedItem(item)
        setFormMode('edit')
    }
    const closeForm = () => {
        setSelectedItem(null)
        setFormMode(null)
    }

    const saveItem = async (data) => {
        if (formMode === 'edit' && selectedItem) {
            const updated = await updateAdminUser(selectedItem.id, data)
            setItems(prev => prev.map(u => u.id === selectedItem.id ? updated : u))
            closeForm()
            toastManager.add({ title: 'Usuario actualizado', description: 'Los cambios se han guardado correctamente.', type: 'success' })
            return
        }

        if (data.user_type === 'upct') {
            await createAdminUpctUser(data)
        } else {
            await createAdminExternalUser(data)
        }
        await load()
        closeForm()
        toastManager.add({ title: 'Usuario creado', description: 'El usuario se ha creado correctamente.', type: 'success' })
    }

    const deleteItem = async (item) => {
        const ok = await confirm(`¿Seguro que quieres eliminar al usuario "${item.name}"? Esta acción no se puede deshacer.`)
        if (!ok) return
        try {
            await deleteAdminUser(item.id)
            await load()
            toastManager.add({ title: 'Eliminado', description: 'El usuario se ha eliminado.', type: 'success' })
        } catch {
            toastManager.add({ title: 'Error', description: 'No se pudo eliminar el usuario.', type: 'error' })
        }
    }

    const approveUser = async (item) => {
        try {
            await approveAdminUser(item.id)
            setItems(prev => prev.map(u => u.id === item.id ? { ...u, is_approved: true } : u))
            setCounts(prev => ({ ...prev, pending: prev.pending - 1 }))
            toastManager.add({ title: 'Usuario aprobado', description: `${item.name} ya puede iniciar sesión.`, type: 'success' })
        } catch {
            toastManager.add({ title: 'Error', description: 'No se pudo aprobar el usuario.', type: 'error' })
        }
    }

    const toggleAdmin = async (item) => {
        try {
            const result = await toggleAdminUser(item.id)
            setItems(prev => prev.map(u =>
                u.id === item.id ? { ...u, role: result.role } : u
            ))
            const isNowAdmin = result.role === 'admin'
            toastManager.add({
                title: 'Rol actualizado',
                description: `${item.name} ahora es ${isNowAdmin ? 'administrador' : 'usuario UPCT'}.`,
                type: 'success',
            })
        } catch {
            toastManager.add({ title: 'Error', description: 'No se pudo cambiar el rol.', type: 'error' })
        }
    }

    return {
        items,
        total,
        counts,
        totalPages: pages,
        page,
        setPage,
        loading,
        formMode,
        selectedItem,
        filter,
        setFilter,
        search,
        setSearch,
        confirmProps,
        openCreate,
        openEdit,
        closeForm,
        saveItem,
        deleteItem,
        approveUser,
        toggleAdmin,
    }
}

export default useUserCollection
