import ContactForm from '@/components/Forms/ContactForm'
import TastingForm from '@/components/Forms/TastingForm'

const CmsForm = ({ form }) => {
    if (form === 'contacto') return <ContactForm />
    if (form === 'catas') return <TastingForm />
    return null
}

export default CmsForm
