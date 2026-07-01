import ActionsCell from './cells/ActionsCell'
import CifCell     from './cells/CifCell'
import RoleCell    from './cells/RoleCell'
import StatusCell  from './cells/StatusCell'
import TypeCell    from './cells/TypeCell'
import UserCell    from './cells/UserCell'

const UserRow = ({ user, onApprove, onToggleAdmin, onEdit, onDelete }) => (
    <tr className={`group transition-colors ${!user.is_approved ? 'bg-amber-50/50 hover:bg-amber-50/80' : 'hover:bg-gray-50/60'}`}>
        <UserCell   user={user} isApproved={user.is_approved} />
        <CifCell    cif={user.cif} />
        <TypeCell   role={user.role} />
        <RoleCell   role={user.role} onToggleAdmin={onToggleAdmin} />
        <StatusCell isApproved={user.is_approved} />
        <ActionsCell
            user={user}
            onApprove={onApprove}
            onToggleAdmin={onToggleAdmin}
            onEdit={onEdit}
            onDelete={onDelete}
        />
    </tr>
)

export default UserRow
