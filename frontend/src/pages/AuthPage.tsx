import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Box, Button, Card, CardContent, Stack, Tab, Tabs, TextField, Typography } from '@mui/material'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../app/auth/AuthProvider'

export default function AuthPage() {
  const {user, login, register} = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as {from?: string} | null)?.from || '/profile'
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to="/profile" replace />
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setWorking(true)
    setError('')
    try {
      if (mode === 'register') await register(name.trim(), email.trim(), password)
      else await login(email.trim(), password)
      navigate(from, {replace: true})
    } catch (e) { setError(e instanceof Error ? e.message : 'Ошибка авторизации') }
    finally { setWorking(false) }
  }

  return <Box sx={{py: 6, maxWidth: 520, mx: 'auto'}}>
    <Typography variant="h4" sx={{mb: 3, fontWeight: 700}}>Личный кабинет LostPets</Typography>
    <Card sx={{borderRadius: 3}}><CardContent sx={{p: 4}}>
      <Tabs value={mode} onChange={(_, value: 'login'|'register') => {setMode(value); setError('')}} variant="fullWidth" sx={{mb:3}}>
        <Tab value="login" label="Вход"/><Tab value="register" label="Регистрация"/>
      </Tabs>
      <Box component="form" onSubmit={submit}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          {mode === 'register' && <TextField label="ФИО" value={name} onChange={e=>setName(e.target.value)} required inputProps={{minLength:2, maxLength:120}}/>}
          <TextField label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
          <TextField label="Пароль" type="password" value={password} onChange={e=>setPassword(e.target.value)} required inputProps={{minLength: mode === 'register' ? 8 : undefined}} helperText={mode==='register'?'Минимум 8 символов. Пароль хранится в PostgreSQL в виде Argon2id-хеша.':undefined}/>
          <Button type="submit" variant="contained" size="large" disabled={working}>{working?'Подождите…':mode==='register'?'Зарегистрироваться':'Войти'}</Button>
        </Stack>
      </Box>
    </CardContent></Card>
  </Box>
}
