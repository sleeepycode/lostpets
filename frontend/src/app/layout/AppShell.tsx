import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  AppBar, Box, Button, Container, CssBaseline, Divider, Drawer,
  IconButton, List, ListItemButton, ListItemText, Toolbar, Typography,
} from '@mui/material'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
import { navigation } from '../navigation'
import { useAuth } from '../auth/AuthProvider'

export default function AppShell({children}: {children: ReactNode}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const {user, logout} = useAuth()
  const links = [...navigation, user ? {label: 'Профиль', path: '/profile'} : {label: 'Вход', path: '/auth'}]
  async function exit() {await logout(); setMenuOpen(false); navigate('/auth')}
  return <>
    <CssBaseline/>
    <AppBar position="sticky"><Toolbar sx={{justifyContent:'space-between',minHeight:64}}>
      <Button component={RouterLink} to="/" color="inherit" sx={{textTransform:'none',fontSize:22,fontWeight:800}}>LostPets</Button>
      <Box component="nav" sx={{display:{xs:'none',md:'flex'},gap:1,alignItems:'center'}}>
        {links.map(item=><Button key={item.path} component={RouterLink} to={item.path} color="inherit"
          aria-current={location.pathname===item.path?'page':undefined} sx={{opacity: location.pathname===item.path ? 1 : .85}}>{item.label}</Button>)}
        {user && <Button onClick={()=>void exit()} color="inherit">Выйти</Button>}
      </Box>
      <IconButton color="inherit" aria-label="Открыть меню" onClick={()=>setMenuOpen(true)} sx={{display:{xs:'inline-flex',md:'none'}}}>
        <Typography sx={{fontSize:28}}>☰</Typography>
      </IconButton>
    </Toolbar></AppBar>
    <Drawer anchor="right" open={menuOpen} onClose={()=>setMenuOpen(false)}>
      <Box role="navigation" sx={{width:270,pt:2}}><Box sx={{px:2,pb:2,display:'flex',justifyContent:'space-between'}}>
        <Typography variant="h6">LostPets</Typography>
        <IconButton onClick={()=>setMenuOpen(false)} aria-label="Закрыть меню">✕</IconButton>
      </Box><Divider/><List>
        {links.map(item=><ListItemButton key={item.path} component={RouterLink} to={item.path}
          onClick={()=>setMenuOpen(false)} selected={location.pathname===item.path}>
          <ListItemText primary={item.label}/></ListItemButton>)}
        {user && <ListItemButton onClick={()=>void exit()}><ListItemText primary="Выйти"/></ListItemButton>}
      </List></Box>
    </Drawer>
    <Container maxWidth="lg" component="main">{children}</Container>
  </>
}
