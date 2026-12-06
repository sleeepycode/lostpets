import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useNavigate } from 'react-router'
import type { Animal } from '../../../entities/animal/model/animalStore'
import { prepareImage } from '../../../shared/lib/prepareImage'
import { addAnimal, uploadImage } from '../../../shared/api/animals'
import { useAuth } from '../../../app/auth/AuthProvider'

/** Controlled form + validated photo, persisted in PostgreSQL via FastAPI. */
export function useAnimalForm() {
  const {request} = useAuth()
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
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
      setError('Допустимы только JPG, PNG и WebP.'); event.target.value = ''; return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Размер фото не должен превышать 5 МБ.'); event.target.value = ''; return
    }
    setProcessing(true)
    try {setPhoto(await prepareImage(file))}
    catch {setError('Не удалось обработать фотографию.'); event.target.value=''}
    finally {setProcessing(false)}
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (processing) return
    setError('')
    if (!name.trim() || !city.trim() || !description.trim()) {
      setError('Заполните кличку, город и описание.'); return
    }
    if (!photo) {setError('Добавьте фотографию животного.'); return}
    setProcessing(true)
    try {
      const photo_url = await uploadImage(request, photo)
      const animal = await addAnimal(request, {name:name.trim(),type,status,city:city.trim(),
        description:description.trim(),photo_url})
      navigate(`/animals/${animal.id}`)
    } catch (e) {setError(e instanceof Error ? e.message : 'Ошибка сохранения объявления')}
    finally {setProcessing(false)}
  }

  return {name,setName,type,setType,status,setStatus,city,setCity,description,setDescription,
    photo,error,processing,handlePhoto,handleSubmit}
}
