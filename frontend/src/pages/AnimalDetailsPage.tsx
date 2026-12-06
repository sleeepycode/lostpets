import { useEffect, useState } from 'react'
import { Alert, Box, Button, Card, CardContent, Chip, Divider, Stack, Typography } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Link as RouterLink, useNavigate, useParams } from 'react-router'
import { useAuth } from '../app/auth/AuthProvider'
import { deleteAnimal, fetchAnimal } from '../shared/api/animals'
import DataState from '../shared/ui/DataState'
import type { Animal } from '../entities/animal/model/animalStore'

export default function AnimalDetailsPage() {
  const {id} = useParams()
  const {user,request} = useAuth()
  const navigate = useNavigate()
  const [animal,setAnimal] = useState<Animal|null>(null)
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState('')
  const [version,setVersion] = useState(0)
  useEffect(()=>{
    let active=true
    setLoading(true); setError('')
    void fetchAnimal(request,Number(id)).then(item=>{if(active)setAnimal(item)})
      .catch((e:unknown)=>{if(active){setAnimal(null);setError(e instanceof Error?e.message:'Ошибка загрузки')}})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[request,id,version])
  async function remove() {
    if (!animal || !window.confirm(`Удалить объявление «${animal.name}»?`)) return
    setError('')
    try {await deleteAnimal(request,animal.id);navigate('/animals')}
    catch(e){setError(e instanceof Error?e.message:'Не удалось удалить объявление')}
  }
  return <Box sx={{py:5}}>
    <Button component={RouterLink} to="/animals" startIcon={<ArrowBackIcon/>} sx={{mb:3}}>Назад к объявлениям</Button>
    <DataState loading={loading} error={error} empty={!animal && !error} onRetry={()=>setVersion(v=>v+1)} emptyText="Объявление не найдено."/>
    {!loading && animal && <Card sx={{borderRadius:3,overflow:'hidden'}}>
      {animal.photo_url ? <Box component="img" src={animal.photo_url} alt={animal.name} sx={{width:'100%',height:360,objectFit:'contain',bgcolor:'#edf4f7'}}/> :
        <Box sx={{height:220,bgcolor:'#edf4f7',display:'flex',justifyContent:'center',alignItems:'center',fontSize:90}}>{animal.type==='Кошка'?'🐈':'🐕'}</Box>}
      <CardContent sx={{p:4}}><Stack direction="row" sx={{justifyContent:'space-between',alignItems:'center',gap:2,mb:2}}>
        <Typography variant="h4">{animal.name}</Typography>
        <Chip label={animal.status==='lost'?'Потерян':'Найден'} color={animal.status==='lost'?'error':'success'}/>
      </Stack><Divider sx={{mb:3}}/>
        <Stack spacing={2}>
          <Typography><strong>Вид:</strong> {animal.type}</Typography>
          <Typography><strong>Город:</strong> {animal.city}</Typography>
          <Typography><strong>Описание:</strong> {animal.description}</Typography>
          <Typography color="text.secondary">ID: {animal.id} · Владелец: {animal.owner_id}</Typography>
          {user?.id===animal.owner_id && <Stack direction="row" spacing={2}>
            <Button component={RouterLink} to={`/animals/${animal.id}/edit`} variant="contained">Редактировать</Button>
            <Button variant="outlined" color="error" onClick={()=>void remove()}>Удалить</Button>
          </Stack>}
        </Stack>
      </CardContent>
    </Card>}
  </Box>
}
