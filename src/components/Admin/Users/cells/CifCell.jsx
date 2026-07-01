const CifCell = (props) => {

    const { cif } = props

    return (
        <td className="
            px-5 py-3.5
            align-middle
            font-mono text-xs text-gray-400
        ">
            {
                cif ?? <span className="text-gray-300">—</span>
            }
        </td>
    )
}

export default CifCell
