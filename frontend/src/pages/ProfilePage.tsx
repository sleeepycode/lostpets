import { Alert, Box, Button, Card, CardContent, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router'
import { useState } from 'react'
import { useAuth } from '../app/auth/AuthProvider'

export default function ProfilePage() {
  const {user, logout, request} = useAuth()
  const navigate = useNavigate()
  const [checked, setChecked] = useState<string>('')
  const [error, setError] = useState('')
  if (!user) return null
  return <Box sx={{py: 5, maxWidth: 760}}>
    <Typography variant="h4" sx={{mb: 3, fontWeight: 700}}>Личный кабинет</Typography>
    <Card sx={{borderRadius: 3}}><CardContent sx={{p: 3}}><Stack spacing={2}>
      <Typography><strong>ID пользователя:</strong> {user.id}</Typography>
      <Typography><strong>ФИО:</strong> {user.full_name}</Typography>
      <Typography><strong>Email:</strong> {user.email}</Typography>
      <Typography color="text.secondary">Проверка защищённого API: GET /api/auth/me</Typography>
      <Button variant="outlined" onClick={async()=>{
        setError(''); try { const u=await request<{email:string}>('/api/auth/me'); setChecked(`Сервер подтвердил доступ: ${u.email}`) }
        catch(e){setError(e instanceof Error?e.message:'Ошибка')}
      }}>Проверить access token</Button>
      {checked && <Alert severity="success">{checked}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
      <Button variant="contained" color="error" onClick={async()=>{await logout(); navigate('/auth')}}>Выйти и отозвать refresh token</Button>
    </Stack></CardContent></Card>
  </Box>
}
