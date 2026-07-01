import Map from "./Map"

const Location = () => {
    return (
        <section className="
            md:border-r border-b md:border-b-0 border-footer-divider
            h-full
        ">
            <h1 className="
                text-footer-title text-lg
                pb-2
            ">
                LOCALIZACIÓN
            </h1>
            <Map />
        </section>
    )
}

export default Location