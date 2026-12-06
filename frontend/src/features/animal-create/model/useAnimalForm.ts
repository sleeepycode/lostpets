import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useNavigate } from 'react-router'
import type { Animal } from '../../../entities/animal/model/animalStore'
import { createAnimal } from '../../../entities/animal/model/animalStore'
import { prepareImage } from '../../../shared/lib/prepareImage'

// Хук отвечает за действия пользователя, страница — за отображение формы.
export function useAnimalForm() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [type, setType] = useState<Animal['type']>('Кошка')
  const [status, setStatus] = useState<Animal['status']>('lost')
  const [city, setCity] = useState('')
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState('')
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    setPhoto('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Допустимы только JPG, PNG и WebP.')
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Размер фотографии не должен превышать 5 МБ.')
      event.target.value = ''
      return
    }
    setProcessing(true)
    try {
      setPhoto(await prepareImage(file))
    } catch {
      setError('Не удалось обработать фотографию.')
      event.target.value = ''
    } finally {
      setProcessing(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!name.trim() || !city.trim() || !description.trim()) {
      setError('Заполните кличку, город и описание.')
      return
    }
    if (!photo) {
      setError('Добавьте фотографию животного.')
      return
    }
    if (processing) return
    try {
      const animal = createAnimal({
        name: name.trim(), type, status, city: city.trim(), description: description.trim(),
        icon: type === 'Кошка' ? '🐈' : '🐕', photo,
      })
      navigate(`/animals/${animal.id}`)
    } catch {
      setError('Не удалось сохранить объявление. Возможно, хранилище браузера заполнено.')
    }
  }

  return {
    name, setName, type, setType, status, setStatus,
    city, setCity, description, setDescription,
    photo, error, processing, handlePhoto, handleSubmit,
  }
}
