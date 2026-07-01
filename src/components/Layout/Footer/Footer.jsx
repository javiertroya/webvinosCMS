import Access from "./Access/Access"
import Direct from "./Direct/Direct"
import Location from "./Location/Location"
import Contact from "./Contact/Contact"
import Bottom from "./Bottom"

const Footer = () => {

    // .............................
    return (
        <footer className="
            bg-footer
            text-gray-300
            px-page
        ">
            <Access />
            <div className="
                grid gap-8 md:grid-cols-3 md:gap-x-5
                md:h-103
                py-5
            ">
                <Direct />
                <Location />
                <Contact />
            </div>
            <Bottom />
        </footer>
    )
}

export default Footer
