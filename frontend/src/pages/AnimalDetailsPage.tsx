import { Box, Button, Card, CardContent, Chip, Divider, Stack, Typography } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Link as RouterLink, useParams } from 'react-router'
import { useAnimals } from '../shared/lib/useAnimals'
import DataState from '../shared/ui/DataState'

export default function AnimalDetailsPage() {
  const { id } = useParams()
  const { animals, loading, error, retry } = useAnimals()
  const animal = animals.find((item) => item.id === Number(id))
  return (
    <Box sx={{ py: 5 }}>
      <Button component={RouterLink} to="/animals" startIcon={<ArrowBackIcon />} sx={{ mb: 3 }}>Назад к объявлениям</Button>
      <DataState loading={loading} error={error} empty={!animal} onRetry={retry} emptyText="Объявление не найдено." />
      {!loading && !error && animal && (
        <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {animal.photo ? (
            <Box component="img" src={animal.photo} alt={animal.name}
              sx={{ width: '100%', height: 320, objectFit: 'contain', bgcolor: '#edf4f7' }} />
          ) : (
            <Box sx={{ height: 260, bgcolor: '#edf4f7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100 }}>
              {animal.icon}
            </Box>
          )}
          <CardContent sx={{ p: 4 }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 3 }}>
              <Typography variant="h4">{animal.name}</Typography>
              <Chip label={animal.status === 'lost' ? 'Потерян' : 'Найден'} color={animal.status === 'lost' ? 'error' : 'success'} />
            </Stack>
            <Divider sx={{ mb: 3 }} />
            <Stack spacing={2}>
              <Typography><strong>Вид:</strong> {animal.type}</Typography>
              <Typography><strong>Город:</strong> {animal.city}</Typography>
              <Typography><strong>Описание:</strong> {animal.description}</Typography>
              <Typography color="text.secondary">Номер объявления: #{animal.id}</Typography>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Box>
  )
}
