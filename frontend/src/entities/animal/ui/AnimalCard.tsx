import { Box, Button, Card, CardActions, CardContent, Chip, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import type { Animal } from '../model/animalStore'

interface AnimalCardProps {
  animal: Animal
  compact?: boolean
}

// Одна карточка для главной, каталога и результатов поиска по фото.
export default function AnimalCard({ animal, compact = false }: AnimalCardProps) {
  return (
    <Card sx={{ borderRadius: 3, display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%',
      transition: 'transform 180ms ease, box-shadow 180ms ease',
      '&:hover': { transform: 'translateY(-3px)', boxShadow: 5 },
      '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } } }}>
      {animal.photo ? (
        <Box component="img" src={animal.photo} alt={animal.name}
          sx={{ width: '100%', height: compact ? 160 : 190, objectFit: 'cover' }} />
      ) : (
        <Box sx={{ height: compact ? 160 : 190, bgcolor: '#edf4f7', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 75 }} aria-label={`Вид животного: ${animal.type}`}>
          {animal.icon}
        </Box>
      )}
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1, alignItems: 'center', mb: 1 }}>
          <Typography variant="h6">{animal.name}</Typography>
          <Chip size="small" label={animal.status === 'lost' ? 'Потерян' : 'Найден'}
            color={animal.status === 'lost' ? 'error' : 'success'} />
        </Stack>
        <Typography color="text.secondary">{animal.type} · {animal.city}</Typography>
        {!compact && <Typography sx={{ mt: 2 }}>{animal.description}</Typography>}
      </CardContent>
      <CardActions sx={{ p: 2 }}>
        <Button component={RouterLink} to={`/animals/${animal.id}`} variant={compact ? 'outlined' : 'contained'} fullWidth>
          Подробнее
        </Button>
      </CardActions>
    </Card>
  )
}
