import ACCESS from "../../../../mocks/access"
import AccessItem from "./AccessItem"

const Access = () => {

    // .............................
    const renderAccess = (value) => {
        return <AccessItem
            key={value.id}
            label={value.label}
            icon={value.icon}
            link={value.link}
        />
    }

    // .............................
    return (
        <div className="
            flex flex-wrap items-center justify-center gap-x-5 gap-y-3 py-4 sm:justify-between
            border-footer-divider border-b
            min-h-16
        ">
            {
                ACCESS.map(renderAccess)
            }
        </div>
    )
}

export default Access
