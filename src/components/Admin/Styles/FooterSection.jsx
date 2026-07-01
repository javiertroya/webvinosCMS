import StylesSection from '@/components/Admin/Styles/StylesSection'
import { Input } from '@/components/UI/coss/input'

const FALLBACK = `© ${new Date().getFullYear()} Todos los derechos reservados.`
const SECTION_LABEL = 'text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-3'

const FooterSection = ({ register, watch }) => {
    const copyright   = watch('footer_copyright')
    const footerBg    = watch('secondary_color') || '#223369'
    const bodyFont    = watch('font_family_body') || 'Inter'

    return (
        <StylesSection title="Footer">
            <div className="space-y-6">

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Texto de copyright
                    </label>
                    <Input
                        placeholder={FALLBACK}
                        {...register('footer_copyright')}
                    />
                    <p className="text-xs text-gray-400 mt-1.5">
                        Aparece en la barra inferior del footer. Si se deja vacío se usa: <span className="font-mono">{FALLBACK}</span>
                    </p>
                </div>

                <div>
                    <p className={SECTION_LABEL}>Vista previa</p>
                    <div className="overflow-hidden rounded-xl border border-gray-100">
                        {/* Contenido de página simulado */}
                        <div className="flex flex-col gap-2 bg-gray-50 px-6 py-5">
                            <div className="h-2 w-32 rounded-full bg-gray-200" />
                            <div className="h-1.5 w-56 rounded-full bg-gray-200" />
                            <div className="h-1.5 w-44 rounded-full bg-gray-200" />
                        </div>
                        {/* Barra inferior del footer */}
                        <div
                            className="flex h-16 items-center justify-center px-6"
                            style={{
                                backgroundColor: footerBg,
                                borderTop: '1px solid #697fc5',
                                fontFamily: bodyFont,
                                color: '#d1d5db',
                                fontSize: '0.75rem',
                            }}
                        >
                            {copyright || FALLBACK}
                        </div>
                    </div>
                </div>

            </div>
        </StylesSection>
    )
}

export default FooterSection
