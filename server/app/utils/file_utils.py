from pathlib import Path


UPLOADS_ROOT = Path(__file__).resolve().parents[2] / "uploads"


def delete_resource_file(public_url: str | None) -> None:
    if not public_url or not public_url.startswith("/uploads/"):
        return

    uploads_root = UPLOADS_ROOT.resolve()
    relative_path = public_url.removeprefix("/uploads/")
    file_path = (uploads_root / relative_path).resolve()

    if uploads_root not in file_path.parents:
        return

    if file_path.is_file():
        file_path.unlink()
