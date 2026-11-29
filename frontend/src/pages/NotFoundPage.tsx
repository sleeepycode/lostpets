import { Button, Paper, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'

export default function NotFoundPage() {
  return (
    <Paper sx={{ p: 4, mt: 5, borderRadius: 3 }}>
      <Typography variant="h4" gutterBottom>404 — страница не найдена</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Проверьте адрес страницы.</Typography>
      <Button component={RouterLink} to="/" variant="contained">На главную</Button>
    </Paper>
  )
}
