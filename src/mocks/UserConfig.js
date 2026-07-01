import { Building2, Globe, GraduationCap, ShieldCheck } from 'lucide-react'

export const ROLE_CONFIG = {
    admin:    { label: 'Admin',   variant: 'destructive', icon: ShieldCheck },
    upct:     { label: 'UPCT',    variant: 'default',     icon: GraduationCap },
    external: { label: 'Externo', variant: 'secondary',   icon: Globe },
}

export const TYPE_CONFIG = {
    admin:    { label: 'UPCT',    variant: 'default',   icon: Building2 },
    upct:     { label: 'UPCT',    variant: 'default',   icon: Building2 },
    external: { label: 'Externo', variant: 'secondary', icon: Globe },
}
