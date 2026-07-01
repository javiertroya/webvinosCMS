const AccessItem = (props) => {

    // .............................
    const { label, icon, link } = props

    // .............................
    return (
        <a
            href={link}
            className="
                flex items-center gap-x-2
                text-lg
                h-full
                hover:text-white
        ">
            {
                icon.element ? <icon.source size={42} /> : <img src={icon.source} className={icon.heightClass} />
            }
            {label}
        </a>
    )
}

export default AccessItem