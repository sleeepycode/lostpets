"""Authenticated photo upload for lost-pet listings. Public static image URLs."""
from io import BytesIO
from pathlib import Path
import secrets
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from PIL import Image, ImageOps, UnidentifiedImageError
from pydantic import BaseModel, HttpUrl
from app.core.security import get_current_user
from app.models.user import User

router = APIRouter(prefix='/photos', tags=['Photos'])
MAX_BYTES = 5 * 1024 * 1024
UPLOAD_DIR = Path(__file__).resolve().parents[2] / 'uploads'
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


class PhotoResult(BaseModel):
    photo_url: HttpUrl


@router.post('', status_code=status.HTTP_201_CREATED, response_model=PhotoResult)
async def upload_photo(request: Request, file: UploadFile = File(...),
                       current: User = Depends(get_current_user)):
    # Auth dependency ensures only signed-in users can upload.
    del current
    if file.content_type not in {'image/jpeg', 'image/png', 'image/webp'}:
        raise HTTPException(422, 'Разрешены только JPG, PNG и WebP')
    content = await file.read(MAX_BYTES + 1)
    if len(content) > MAX_BYTES:
        raise HTTPException(413, 'Файл превышает лимит 5 МБ')
    if not content:
        raise HTTPException(422, 'Фотография не может быть пустой')
    try:
        with Image.open(BytesIO(content)) as original:
            if original.format not in {'JPEG', 'PNG', 'WEBP'}:
                raise HTTPException(422, 'Неверный формат изображения')
            if original.width * original.height > 16_000_000:
                raise HTTPException(413, 'Слишком большое разрешение фотографии')
            transposed = ImageOps.exif_transpose(original)
            transposed.thumbnail((1200, 1200))
            if transposed.mode not in {'RGB', 'L'}:
                background = Image.new('RGB', transposed.size, '#ffffff')
                if 'A' in transposed.getbands():
                    background.paste(transposed, mask=transposed.getchannel('A'))
                else:
                    background.paste(transposed.convert('RGB'))
                prepared = background
            else:
                prepared = transposed.convert('RGB')
            dest = UPLOAD_DIR / (secrets.token_hex(16) + '.jpg')
            prepared.save(dest, format='JPEG', quality=82, optimize=True)
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        raise HTTPException(422, 'Не удалось прочитать изображение') from None
    url = f"{str(request.base_url).rstrip('/')}/media/{dest.name}"
    return PhotoResult(photo_url=url)
