import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Box, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router'
import { useAuth } from '../app/auth/AuthProvider'
import type { SessionUser } from '../app/auth/AuthProvider'

export default function ProfilePage() {
  const {user,updateUser,logout,request} = useAuth()
  const navigate=useNavigate()
  const [name,setName]=useState(user?.full_name||'')
  const [email,setEmail]=useState(user?.email||'')
  const [error,setError]=useState('')
  const [message,setMessage]=useState('')
  const [saving,setSaving]=useState(false)
  useEffect(()=>{setName(user?.full_name||'');setEmail(user?.email||'')},[user?.id,user?.full_name,user?.email])
  if(!user)return null

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setSaving(true); setError('');setMessage('')
    try {
      const updated=await request<SessionUser>(`/api/users/${user!.id}`,{
        method:'PATCH',body:JSON.stringify({full_name:name.trim(),email:email.trim()})})
      updateUser(updated);setMessage('Профиль обновлён в PostgreSQL')
    }catch(e){setError(e instanceof Error?e.message:'Ошибка обновления')}
    finally{setSaving(false)}
  }
  async function remove() {
    if(!window.confirm('Удалить аккаунт? Сначала необходимо удалить все свои объявления.'))return
    setError('');setMessage('')
    try {await request<void>(`/api/users/${user!.id}`,{method:'DELETE'});await logout();navigate('/auth')}
    catch(e){setError(e instanceof Error?e.message:'Ошибка удаления')}
  }
  return <Box sx={{py:5,maxWidth:720,mx:'auto'}}>
    <Typography variant="h4" sx={{mb:3}}>Личный кабинет</Typography>
    <Typography color="text.secondary" sx={{mb:3}}>Пользователь #{user.id}. Изменения сохраняются в общей PostgreSQL.</Typography>
    <Card sx={{borderRadius:3}}><CardContent sx={{p:4}}><Box component="form" onSubmit={save}>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        {message && <Alert severity="success">{message}</Alert>}
        <TextField required label="ФИО" value={name} onChange={e=>setName(e.target.value)} inputProps={{maxLength:120}}/>
        <TextField required type="email" label="Email" value={email} onChange={e=>setEmail(e.target.value)}/>
        <Button type="submit" variant="contained" disabled={saving}>Сохранить профиль</Button>
        <Button variant="outlined" color="error" onClick={()=>void remove()}>Удалить аккаунт</Button>
        <Button variant="text" onClick={async()=>{await logout();navigate('/auth')}}>Выйти</Button>
      </Stack></Box></CardContent></Card>
  </Box>
}
