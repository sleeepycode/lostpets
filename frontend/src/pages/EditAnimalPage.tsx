import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Box, Button, Card, CardContent, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useNavigate, useParams } from 'react-router'
import { useAuth } from '../app/auth/AuthProvider'
import { editAnimal, fetchAnimal, uploadImage } from '../shared/api/animals'
import { prepareImage } from '../shared/lib/prepareImage'
import type { Animal } from '../entities/animal/model/animalStore'

export default function EditAnimalPage() {
  const {id} = useParams()
  const {user,request} = useAuth()
  const navigate=useNavigate()
  const [animal,setAnimal]=useState<Animal|null>(null)
  const [name,setName]=useState('')
  const [city,setCity]=useState('')
  const [description,setDescription]=useState('')
  const [type,setType]=useState<Animal['type']>('Кошка')
  const [status,setStatus]=useState<Animal['status']>('lost')
  const [newPhoto,setNewPhoto]=useState('')
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState('')

  useEffect(()=>{
    let active=true
    void fetchAnimal(request,Number(id)).then(data=>{
      if(!active)return
      setAnimal(data); setName(data.name); setCity(data.city); setDescription(data.description)
      setType(data.type); setStatus(data.status)
    }).catch((e:unknown)=>{if(active)setError(e instanceof Error?e.message:'Ошибка загрузки')})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[id,request])

  async function pickPhoto(file: File | undefined) {
    if(!file)return
    setError('')
    if(!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>5*1024*1024){setError('Фото: JPG/PNG/WebP, до 5 МБ');return}
    try {setNewPhoto(await prepareImage(file))}
    catch {setError('Не удалось обработать фотографию')}
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if(!animal)return
    if(!name.trim()||!city.trim()||!description.trim()){setError('Заполните обязательные поля');return}
    setSaving(true); setError('')
    try {
      const photo_url=newPhoto?await uploadImage(request,newPhoto):animal.photo_url
      const result=await editAnimal(request,animal.id,{name:name.trim(),city:city.trim(),
        description:description.trim(),type,status,photo_url})
      navigate(`/animals/${result.id}`)
    }catch(e){setError(e instanceof Error?e.message:'Ошибка сохранения')}
    finally{setSaving(false)}
  }

  if(loading) return <Box sx={{py:7,textAlign:'center'}}><CircularProgress/></Box>
  if(!animal) return <Alert severity="error" sx={{mt:4}}>{error||'Объявление не найдено'}</Alert>
  if(user?.id!==animal.owner_id) return <Alert severity="error" sx={{mt:4}}>403: редактировать объявление может только владелец.</Alert>
  return <Box sx={{py:5,maxWidth:740,mx:'auto'}}><Typography variant="h4" sx={{mb:3}}>Редактирование объявления #{animal.id}</Typography>
    <Card sx={{borderRadius:3}}><CardContent sx={{p:4}}>
      <Box component="form" onSubmit={submit}><Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Кличка" required value={name} onChange={e=>setName(e.target.value)} inputProps={{maxLength:120}}/>
        <TextField label="Вид" select value={type} onChange={e=>setType(e.target.value as Animal['type'])}>
          <MenuItem value="Кошка">Кошка</MenuItem><MenuItem value="Собака">Собака</MenuItem></TextField>
        <TextField label="Статус" select value={status} onChange={e=>setStatus(e.target.value as Animal['status'])}>
          <MenuItem value="lost">Потерян</MenuItem><MenuItem value="found">Найден</MenuItem></TextField>
        <TextField label="Город" required value={city} onChange={e=>setCity(e.target.value)} inputProps={{maxLength:120}}/>
        <TextField label="Описание" required multiline minRows={4} value={description} onChange={e=>setDescription(e.target.value)} inputProps={{maxLength:5000}}/>
        <Typography>Изменить фото (необязательно)</Typography>
        <input aria-label="Выбрать новое фото" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>void pickPhoto(e.target.files?.[0])}/>
        {(newPhoto||animal.photo_url)&&<Box component="img" src={newPhoto||animal.photo_url||''} alt="Фото" sx={{maxHeight:220,maxWidth:'100%',objectFit:'contain'}}/>}
        <Button type="submit" variant="contained" size="large" disabled={saving}>{saving?'Сохраняем…':'Сохранить изменения'}</Button>
      </Stack></Box>
    </CardContent></Card>
  </Box>
}
