import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material'
import PetsIcon from '@mui/icons-material/Pets'
import SearchIcon from '@mui/icons-material/Search'
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined'
import { Link as RouterLink } from 'react-router'
import AnimalCard from '../entities/animal/ui/AnimalCard'
import { useAnimals } from '../shared/lib/useAnimals'
import DataState from '../shared/ui/DataState'

export default function HomePage() {
  const { animals, loading, error, retry } = useAnimals()
  const lostCount = animals.filter((animal) => animal.status === 'lost').length
  const foundCount = animals.filter((animal) => animal.status === 'found').length
  const recentAnimals = [...animals].reverse().slice(0, 3)

  return (
    <Box sx={{ py: 4 }}>
      <Box sx={{ background: 'linear-gradient(135deg, #1255a0, #2196f3)', color: 'white', borderRadius: 4, p: { xs: 4, md: 7 }, mb: 5 }}>
        <PetsIcon sx={{ fontSize: 55, mb: 2 }} />
        <Typography variant="h2" sx={{ fontWeight: 800, fontSize: { xs: '2.2rem', md: '3.5rem' }, mb: 2 }}>
          Поможем питомцам вернуться домой
        </Typography>
        <Typography variant="h6" sx={{ maxWidth: 650, opacity: 0.9, mb: 4 }}>
          LostPets — сервис поиска потерянных и найденных животных. Размещайте объявления и помогайте питомцам вернуться домой.
        </Typography>
        <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap' }}>
          <Button variant="contained" color="inherit" component={RouterLink} to="/animals" startIcon={<SearchIcon />}
            sx={{ color: '#1255a0' }}>Найти животное</Button>
          <Button variant="outlined" component={RouterLink} to="/create" startIcon={<AddCircleOutlinedIcon />}
            sx={{ color: 'white', borderColor: 'white' }}>Создать объявление</Button>
        </Stack>
      </Box>
      <DataState loading={loading} error={error} empty={!animals.length} onRetry={retry} />
      {!loading && !error && animals.length > 0 && (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 3, mb: 5 }}>
            {[
              { label: 'Всего объявлений', value: animals.length },
              { label: 'Потерянные', value: lostCount },
              { label: 'Найденные', value: foundCount },
            ].map((item) => (
              <Card key={item.label} sx={{ borderRadius: 3 }}>
                <CardContent sx={{ textAlign: 'center', py: 3 }}>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.main' }}>{item.value}</Typography>
                  <Typography color="text.secondary">{item.label}</Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Последние объявления</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 3 }}>
            {recentAnimals.map((animal) => <AnimalCard key={animal.id} animal={animal} compact />)}
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mt: 6, mb: 3 }}>Как работает LostPets</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
            {[
              { title: '1. Найдите объявление', detail: 'Используйте поиск по кличке, городу и виду животного.' },
              { title: '2. Поделитесь информацией', detail: 'Опубликуйте объявление о потерянном или найденном питомце.' },
              { title: '3. Помогите вернуться домой', detail: 'Изучите подробности и помогите найти владельца.' },
            ].map((step) => (
              <Card key={step.title} sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2 }}>{step.title}</Typography>
                  <Typography color="text.secondary">{step.detail}</Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </>
      )}
    </Box>
  )
}
