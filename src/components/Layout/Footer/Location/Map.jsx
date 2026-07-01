import LOCATION from "../../../../mocks/location"

const Map = () => {

    // .............................
    const { location, address, postal, width, height } = LOCATION

    // .............................
    return (
        <div>
            <iframe
                src={location}
                width={width}
                height={height}
                allowFullScreen="yes"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block rounded"
            />
            <address className="
                not-italic text-sm leading-snug
                mt-2
            ">
                { address }<br />
                { postal }
            </address>
        </div>
    )
}

export default Map