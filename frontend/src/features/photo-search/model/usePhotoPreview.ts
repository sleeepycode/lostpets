import { useEffect, useState } from 'react'
import type { ChangeEvent } from 'react'

// Локальный предпросмотр с корректной очисткой URL.createObjectURL.
export function usePhotoPreview() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview) }
  }, [preview])

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    if (!selected) return
    setError('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setError('Выберите изображение JPG, PNG или WebP.')
      setFile(null)
      setPreview('')
      event.target.value = ''
      return
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError('Размер фотографии не должен превышать 5 МБ.')
      setFile(null)
      setPreview('')
      event.target.value = ''
      return
    }
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  return { file, preview, error, handleUpload }
}
