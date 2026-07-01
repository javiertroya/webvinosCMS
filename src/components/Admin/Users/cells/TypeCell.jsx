import { Globe } from 'lucide-react'

import { Badge } from '@/components/UI/coss/badge'
import { TYPE_CONFIG } from '@/mocks/UserConfig'

const TypeCell = (props) => {

    const { role } = props
    const type = TYPE_CONFIG[role] ?? { label: role, variant: 'secondary', icon: Globe }
    const Icon = type.icon

    return (
        <td className="px-5 py-3.5 align-middle">
            <Badge variant={type.variant}>
                <Icon className="h-3.5 w-3.5" />
                {type.label}
            </Badge>
        </td>
    )
}

export default TypeCell
