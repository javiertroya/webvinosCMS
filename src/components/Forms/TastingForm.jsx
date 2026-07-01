import { useState } from 'react'

import { Button } from '@/components/UI/coss/button'
import { Field, FieldLabel } from '@/components/UI/coss/field'
import { Form } from '@/components/UI/coss/form'
import { Input } from '@/components/UI/coss/input'
import { Textarea } from '@/components/UI/coss/textarea'
import { sendTastingRequest } from '@/services/tasting_request_service'

const INITIAL_FORM = {
    name: '',
    email: '',
    phone: '',
    people_count: '',
    message: '',
}

const TastingForm = () => {
    const [form, setForm] = useState(INITIAL_FORM)
    const [status, setStatus] = useState('idle')
    const [error, setError] = useState('')

    const updateField = (field, value) => {
        setForm((current) => ({ ...current, [field]: value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setStatus('sending')
        setError('')

        const peopleCount = form.people_count ? Number(form.people_count) : null

        try {
            await sendTastingRequest({
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                people_count: peopleCount,
                message: form.message.trim(),
            })
            setForm(INITIAL_FORM)
            setStatus('sent')
        } catch (err) {
            setError(err.message || 'No se pudo enviar la solicitud.')
            setStatus('error')
        }
    }

    return (
        <section className="py-8">
            <Form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Formulario de catas</h2>
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Envíanos tus datos y prepararemos una propuesta de cata personalizada.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field>
                        <FieldLabel>Nombre</FieldLabel>
                        <Input
                            name="name"
                            value={form.name}
                            onChange={(event) => updateField('name', event.target.value)}
                            placeholder="Tu nombre"
                            required
                        />
                    </Field>

                    <Field>
                        <FieldLabel>Email</FieldLabel>
                        <Input
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={(event) => updateField('email', event.target.value)}
                            placeholder="tu@email.com"
                            required
                        />
                    </Field>

                    <Field>
                        <FieldLabel>Teléfono</FieldLabel>
                        <Input
                            name="phone"
                            type="tel"
                            value={form.phone}
                            onChange={(event) => updateField('phone', event.target.value)}
                            placeholder="Número de teléfono"
                            required
                        />
                    </Field>

                    <Field>
                        <FieldLabel>Número de personas</FieldLabel>
                        <Input
                            name="people_count"
                            type="number"
                            min="1"
                            max="99"
                            value={form.people_count}
                            onChange={(event) => updateField('people_count', event.target.value)}
                            placeholder="Opcional"
                        />
                    </Field>

                    <Field className="sm:col-span-2">
                        <FieldLabel>Más información</FieldLabel>
                        <Textarea
                            name="message"
                            value={form.message}
                            onChange={(event) => updateField('message', event.target.value)}
                            placeholder="Cuéntanos fecha aproximada, tipo de cata, preferencias o cualquier detalle útil."
                            required
                        />
                    </Field>
                </div>

                {status === 'sent' && (
                    <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                        Solicitud enviada correctamente.
                    </p>
                )}

                {status === 'error' && (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                        {error}
                    </p>
                )}

                <Button type="submit" size="lg" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Enviando...' : 'Enviar solicitud'}
                </Button>
            </Form>
        </section>
    )
}

export default TastingForm
