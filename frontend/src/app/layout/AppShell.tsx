import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  AppBar, Box, Button, Container, CssBaseline, Divider, Drawer,
  IconButton, List, ListItemButton, ListItemText, Toolbar, Typography,
} from '@mui/material'
import { Link as RouterLink, useLocation } from 'react-router'
import { navigation } from '../navigation'

export default function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <>
      <CssBaseline />
      <AppBar position="sticky">
        <Toolbar sx={{ justifyContent: 'space-between', minHeight: 64 }}>
          <Button component={RouterLink} to="/" color="inherit"
            sx={{ textTransform: 'none', fontSize: 22, fontWeight: 800 }}>
            LostPets
          </Button>
          <Box component="nav" aria-label="Основная навигация"
            sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            {navigation.map((item) => (
              <Button key={item.path} component={RouterLink} to={item.path}
                color="inherit" aria-current={location.pathname === item.path ? 'page' : undefined}
                sx={{ opacity: location.pathname === item.path ? 1 : 0.8 }}>
                {item.label}
              </Button>
            ))}
          </Box>
          <IconButton color="inherit" aria-label="Открыть меню"
            aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}>
            <Typography sx={{ fontSize: 28, lineHeight: 1 }}>☰</Typography>
          </IconButton>
        </Toolbar>
      </AppBar>
      <Drawer anchor="right" open={menuOpen} onClose={() => setMenuOpen(false)}>
        <Box role="navigation" aria-label="Мобильная навигация" sx={{ width: 270, maxWidth: '100vw', pt: 2 }}>
          <Box sx={{ px: 2, pb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>LostPets</Typography>
            <IconButton aria-label="Закрыть меню" onClick={() => setMenuOpen(false)}>✕</IconButton>
          </Box>
          <Divider />
          <List>
            {navigation.map((item) => (
              <ListItemButton key={item.path} component={RouterLink} to={item.path}
                onClick={() => setMenuOpen(false)} selected={location.pathname === item.path}>
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>
      <Container maxWidth="lg" component="main">{children}</Container>
    </>
  )
}
