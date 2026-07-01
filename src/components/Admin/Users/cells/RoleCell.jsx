import { Globe } from 'lucide-react'

import { Badge } from '@/components/UI/coss/badge'
import { ROLE_CONFIG } from '@/mocks/UserConfig'

const RoleCell = (props) => {

    const { role, onToggleAdmin } = props
    
    const config = ROLE_CONFIG[role] ?? { label: role, variant: 'secondary', icon: Globe }
    const isUpct = ['admin', 'upct'].includes(role)
    const Icon   = config.icon
    const badge  = (
        <Badge variant={config.variant}>
            <Icon className="h-3.5 w-3.5" />
            {config.label}
        </Badge>
    )

    return (
        <td className="px-5 py-3.5 align-middle">
            {isUpct ? (
                <button
                    type="button"
                    onClick={onToggleAdmin}
                    className="rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
                    title="Haz clic para cambiar el rol"
                >
                    { badge }
                </button>
            ) : badge}
        </td>
    )
}

export default RoleCell
