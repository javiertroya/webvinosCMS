import { CheckCircle2 } from 'lucide-react'

import { Button } from '@/components/UI/coss/button'

const ApproveButton = ({ onClick, title = 'Aprobar', ...props }) => (
    <Button
        variant="outline"
        size="icon-sm"
        onClick={onClick}
        title={title}
        aria-label={title}
        className="border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300"
        {...props}
    >
        <CheckCircle2 className="h-4 w-4" />
    </Button>
)

export default ApproveButton
