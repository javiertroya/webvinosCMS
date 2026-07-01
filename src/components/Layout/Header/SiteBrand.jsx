import { Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL ?? ''

const resolveMediaUrl = (url) => {
    if (!url) return ''
    if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url
    return `${API_URL}${url}`
}

const SiteBrand = ({ settings, className = '', imageClassName = 'h-8 lg:h-10', textClassName = '' }) => {
    const logoUrl = resolveMediaUrl(settings?.logo_url)
    const siteName = settings?.site_name || 'Wine CMS'

    return (
        <Link to="/" className={`inline-flex min-w-0 items-center ${className}`}>
            {logoUrl ? (
                <img src={logoUrl} alt={siteName} className={`block w-auto object-contain ${imageClassName}`} />
            ) : (
                <span className={textClassName}>
                    {siteName}
                </span>
            )}
        </Link>
    )
}

export default SiteBrand
