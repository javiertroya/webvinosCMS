import MemberForm from "@/components/Forms/AuthForms/MemberForm"
import ParticularForm from "@/components/Forms/AuthForms/ParticularForm"

const TABS = [
    {
        value: "member",
        label: "Miembro UPCT",
        Element: MemberForm
    },
    {
        value: "particular",
        label: "Particular / Empresa",
        Element: ParticularForm
    },
]

export default TABS