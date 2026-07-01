import {
    ApproveButton,
    DeleteButton,
    EditButton,
    ToggleAdminButton,
} from '@/components/Admin/UI/ActionButtons'

const ActionsCell = (props) => {

    const { user, onApprove, onToggleAdmin, onEdit, onDelete } = props
    const isUpct     = ['admin', 'upct'].includes(user.role)
    const isApproved = user.is_approved

    return (
        <td className="px-5 py-3.5 align-middle">
            <div className="flex justify-end gap-1.5">
                {!isApproved && (
                    <ApproveButton onClick={onApprove} title="Aprobar usuario" />
                )}
                {isUpct && (
                    <ToggleAdminButton isAdmin={user.role === 'admin'} onClick={onToggleAdmin} />
                )}
                <EditButton onClick={onEdit} title="Editar usuario" />
                <DeleteButton onClick={onDelete} title="Eliminar usuario" />
            </div>
        </td>
    )
}

export default ActionsCell
