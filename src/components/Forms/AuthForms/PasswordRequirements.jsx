import { Badge } from "@/components/UI/coss/badge"
import { getPasswordChecks } from "@/components/Forms/AuthForms/authValidation"

const REQUIREMENTS = [
    { key: "minLength", label: "Mínimo 8 caracteres" },
    { key: "uppercase", label: "Una mayúscula" },
    { key: "lowercase", label: "Una minúscula" },
    { key: "number", label: "Un número" },
    { key: "symbol", label: "Un símbolo" },
]

const PasswordRequirements = ({ password }) => {
    const checks = getPasswordChecks(password)

    return (
        <div className="flex flex-wrap gap-1">
            {REQUIREMENTS.map((requirement) => (
                <Badge
                    className={
                        checks[requirement.key]
                            ? "border-green-200 bg-green-100 text-green-700"
                            : "border-muted-foreground/20 text-muted-foreground"
                    }
                    key={requirement.key}
                    size="sm"
                    variant={checks[requirement.key] ? "success" : "outline"}
                >
                    {requirement.label}
                </Badge>
            ))}
        </div>
    )
}

export default PasswordRequirements
