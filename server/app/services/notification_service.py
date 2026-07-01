import logging
import os
import smtplib
from datetime import date, datetime, time
from email.message import EmailMessage


logger = logging.getLogger(__name__)


class NotificationService:
    SMTP_HOST = os.getenv("SMTP_HOST", "localhost")
    SMTP_PORT = int(os.getenv("SMTP_PORT", "25"))
    SMTP_USERNAME = os.getenv("SMTP_USERNAME")
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")
    SMTP_USE_TLS = os.getenv("SMTP_USE_TLS", "false").lower() == "true"
    SMTP_TIMEOUT = int(os.getenv("SMTP_TIMEOUT", "10"))
    MAIL_FROM = os.getenv("MAIL_FROM", "no-reply@example.com")
    MAIL_TO = os.getenv("ADMIN_NOTIFICATION_EMAIL", "admin@example.com")
    TASTING_REQUEST_EMAIL = os.getenv("TASTING_REQUEST_EMAIL", "vinosydelicatessencartagena@gmail.com")

    @staticmethod
    def _stringify(value):
        if value is None:
            return "-"
        if isinstance(value, (datetime, date, time)):
            return value.isoformat()
        return str(value)

    @staticmethod
    def _format_fields(fields: list[tuple[str, object]]) -> str:
        return "\n".join(
            f"{label}: {NotificationService._stringify(value)}"
            for label, value in fields
        )

    @staticmethod
    def send_email(subject: str, body: str, to_email: str | None = None, reply_to: str | None = None):
        message = EmailMessage()
        message["From"] = NotificationService.MAIL_FROM
        message["To"] = to_email or NotificationService.MAIL_TO
        message["Subject"] = subject
        if reply_to:
            message["Reply-To"] = reply_to
        message.set_content(body)

        with smtplib.SMTP(
            NotificationService.SMTP_HOST,
            NotificationService.SMTP_PORT,
            timeout=NotificationService.SMTP_TIMEOUT,
        ) as smtp:
            if NotificationService.SMTP_USE_TLS:
                smtp.starttls()
            if NotificationService.SMTP_USERNAME and NotificationService.SMTP_PASSWORD:
                smtp.login(NotificationService.SMTP_USERNAME, NotificationService.SMTP_PASSWORD)
            smtp.send_message(message)

    @staticmethod
    def _safe_send(subject: str, body: str):
        try:
            NotificationService.send_email(subject, body)
        except Exception:
            logger.exception("No se pudo enviar la notificación por correo: %s", subject)

    @staticmethod
    def notify_tasting_request(request):
        fields = [
            ("Nombre", request.name),
            ("Email", request.email),
            ("Telefono", request.phone),
            ("Numero de personas", request.people_count),
            ("Mas informacion", request.message),
        ]

        body = (
            "Nueva solicitud de cata recibida desde la web.\n\n"
            f"{NotificationService._format_fields(fields)}"
        )

        NotificationService.send_email(
            f"[Wine CMS] Nueva solicitud de cata: {request.name}",
            body,
            to_email=NotificationService.TASTING_REQUEST_EMAIL,
            reply_to=str(request.email),
        )

    @staticmethod
    def notify_pending_registration(user_type: str, user):
        user_data = user.model_dump(exclude={"password"})
        user_type_label = "empresa" if user_type == "upct" else "externo"

        fields = [
            ("Tipo", user_type_label),
            ("Nombre", user_data.get("name")),
            ("Email", user_data.get("email")),
            ("CIF", user_data.get("cif")),
            ("Telefono", user_data.get("phone")),
            ("Direccion", user_data.get("address")),
        ]

        body = (
            "Hay un nuevo usuario pendiente de aprobacion.\n\n"
            f"{NotificationService._format_fields(fields)}"
        )

        NotificationService._safe_send(
            f"[Wine CMS] Nuevo registro pendiente: {user_data.get('name')}",
            body,
        )
