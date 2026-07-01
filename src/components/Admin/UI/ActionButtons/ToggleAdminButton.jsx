import { Shield, ShieldOff } from 'lucide-react'

import { Button } from '@/components/UI/coss/button'

const ToggleAdminButton = ({ isAdmin, onClick, ...props }) => (
    <Button
        variant="outline"
        size="icon-sm"
        onClick={onClick}
        title={isAdmin ? 'Quitar rol de administrador' : 'Hacer administrador'}
        aria-label={isAdmin ? 'Quitar rol de administrador' : 'Hacer administrador'}
        className="hover:bg-blue-200 hover:border-blue-300"
        {...props}
    >
        {isAdmin
            ? <ShieldOff className="h-4 w-4 text-blue-400" />
            : <Shield className="h-4 w-4 text-blue-400" />
        }
    </Button>
)

export default ToggleAdminButton
