import { useState } from 'react'
import { Alert, Box, Button, Card, CardContent, Fade, MenuItem, Stack, TextField, Typography } from '@mui/material'
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'
import SearchIcon from '@mui/icons-material/Search'
import AnimalCard from '../entities/animal/ui/AnimalCard'
import type { Animal } from '../entities/animal/model/animalStore'
import { usePhotoPreview } from '../features/photo-search/model/usePhotoPreview'
import { useAnimals } from '../shared/lib/useAnimals'
import DataState from '../shared/ui/DataState'

export default function SearchPhotoPage() {
  const photo = usePhotoPreview()
  const [type, setType] = useState<Animal['type']>('Кошка')
  const [showResults, setShowResults] = useState(false)
  const { animals, loading, error, retry } = useAnimals()
  const matchingAnimals = animals.filter((animal) => animal.type === type)

  return (
    <Box sx={{ py: 5 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>Поиск животного по фотографии</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Загрузите фотографию питомца и выберите его вид.</Typography>
      <Alert severity="info" sx={{ mb: 4 }}>
        Демонстрационная версия: изображения автоматически не сравниваются. Подбор выполняется по выбранному виду животного.
      </Alert>
      <Card sx={{ borderRadius: 3, mb: 4 }}>
        <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
          <Stack spacing={3}>
            <Box sx={{ textAlign: 'center' }}>
              <PhotoCameraIcon sx={{ fontSize: 65, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" sx={{ fontWeight: 700 }}>Загрузите фотографию</Typography>
              <Typography color="text.secondary">JPG, PNG или WebP, не более 5 МБ</Typography>
            </Box>
            {photo.error && <Alert severity="error">{photo.error}</Alert>}
            <Box sx={{ textAlign: 'center' }}>
              <Button component="label" variant="outlined">
                Выбрать фотографию
                <input type="file" hidden accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => { photo.handleUpload(event); setShowResults(false) }} />
              </Button>
            </Box>
            {photo.file && <Typography color="text.secondary" textAlign="center">Файл: {photo.file.name}</Typography>}
            {photo.preview && <Box component="img" src={photo.preview} alt="Загруженная фотография"
              sx={{ width: '100%', maxWidth: 450, maxHeight: 350, objectFit: 'contain', mx: 'auto', display: 'block', borderRadius: 3 }} />}
            <TextField select label="Вид животного" fullWidth value={type}
              onChange={(event) => { setType(event.target.value as Animal['type']); setShowResults(false) }}>
              <MenuItem value="Кошка">Кошка</MenuItem>
              <MenuItem value="Собака">Собака</MenuItem>
            </TextField>
            <Button variant="contained" size="large" startIcon={<SearchIcon />}
              disabled={!photo.file || loading || Boolean(error)} onClick={() => setShowResults(true)}>
              Показать объявления этого вида
            </Button>
          </Stack>
        </CardContent>
      </Card>
      <DataState loading={loading} error={error} empty={false} onRetry={retry} />
      {showResults && !loading && !error && (
        <Fade in timeout={350}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>Объявления: {type}</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Найдено: {matchingAnimals.length}. Это подборка по виду, а не сходству фотографий.
            </Typography>
            <DataState loading={false} error="" empty={!matchingAnimals.length}
              emptyText="Объявлений выбранного вида пока нет." />
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 3 }}>
              {matchingAnimals.map((animal) => <AnimalCard key={animal.id} animal={animal} compact />)}
            </Box>
          </Box>
        </Fade>
      )}
    </Box>
  )
}
