import { FaWineBottle, FaRegNewspaper, FaEnvelope } from "react-icons/fa6"

const ACCESS = [
    {
        id: 1,
        icon: { element: true, source: FaWineBottle },
        label: "Catalogo",
        link: "/catalogo",
    },
    {
        id: 2,
        icon: { element: true, source: FaRegNewspaper },
        label: "Noticias",
        link: "/noticias",
    },
    {
        id: 3,
        icon: { element: true, source: FaEnvelope },
        label: "Contacto",
        link: "/contacto",
    },
]

export default ACCESS
