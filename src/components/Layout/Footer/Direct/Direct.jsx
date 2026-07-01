import DirectList from "./DirectList"
import useNavigationMenu from "../../../../hooks/useNavigationMenu"

const Direct = () => {
    const menu = useNavigationMenu()

    return (
        <section className="
            md:border-r border-b md:border-b-0 border-footer-divider
            h-full
        ">
            <h1 className="
                text-footer-title text-lg
                pb-2
            ">
                ACCESOS DIRECTOS
            </h1>
            <DirectList
                items={menu}
            />
        </section>
    )
}

export default Direct