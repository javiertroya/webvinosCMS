import ContactForm from "../../../Forms/ContactForm"
import Socials from "./Socials"

const Contact = () => {
    return (
        <section className="
            h-full
        ">
            <h1 className="
                text-footer-title text-lg
                pb-2
            ">
                CONTACTO
            </h1>
            <ContactForm />
            <Socials />
        </section>
    )
}

export default Contact