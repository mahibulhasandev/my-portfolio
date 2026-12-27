from pathlib import Path

from django.conf import settings
from django.core.exceptions import ValidationError
from PIL import Image, UnidentifiedImageError

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_PDF_EXTENSIONS = {".pdf"}


def _get_max_upload_size() -> int:
    return getattr(settings, "MAX_UPLOAD_SIZE_BYTES", 5 * 1024 * 1024)


def validate_image_file(file) -> None:
    """Validate uploaded image extension, size, and actual image integrity via Pillow."""
    max_size = _get_max_upload_size()
    if file.size > max_size:
        raise ValidationError(
            f"Image file size must not exceed {max_size // (1024 * 1024)} MB."
        )

    ext = Path(file.name).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        allowed = ", ".join(sorted(ALLOWED_IMAGE_EXTENSIONS))
        raise ValidationError(f"Unsupported image format. Allowed formats: {allowed}.")

    pos = file.tell() if hasattr(file, "tell") else 0
    try:
        img = Image.open(file)
        img.verify()
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError) as exc:
        raise ValidationError("Uploaded file is not a valid image.") from exc
    finally:
        if hasattr(file, "seek"):
            file.seek(pos)


def validate_pdf_file(file) -> None:
    """Validate uploaded resume extension, size, and PDF magic header."""
    max_size = _get_max_upload_size()
    if file.size > max_size:
        raise ValidationError(
            f"PDF file size must not exceed {max_size // (1024 * 1024)} MB."
        )

    ext = Path(file.name).suffix.lower()
    if ext not in ALLOWED_PDF_EXTENSIONS:
        raise ValidationError("Only PDF (.pdf) files are allowed.")

    pos = file.tell() if hasattr(file, "tell") else 0
    try:
        header = file.read(5)
    finally:
        if hasattr(file, "seek"):
            file.seek(pos)

    if header != b"%PDF-":
        raise ValidationError("Uploaded file is not a valid PDF document.")
