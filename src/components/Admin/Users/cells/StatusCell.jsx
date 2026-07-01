const ApprovedIcon = () => (
    <span className="
        inline-flex items-center gap-1.5
        rounded-full
        px-2.5 py-1
        text-xs font-medium
        bg-emerald-50 text-emerald-600
    ">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Aprobado
    </span>
)

const PendingIcon = () => (
    <span className="
        inline-flex items-center gap-1.5
        rounded-full
        px-2.5 py-1
        text-xs font-medium
        bg-amber-50 text-amber-600
    ">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        Pendiente
    </span>
)

const StatusCell = (props) => {

    const { isApproved } = props

    return (
        <td className="px-5 py-3.5 align-middle">
            {
                isApproved ? <ApprovedIcon /> : <PendingIcon />
            }
        </td>
    )
}

export default StatusCell
