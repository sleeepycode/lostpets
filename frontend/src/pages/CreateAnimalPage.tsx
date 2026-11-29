import { Alert, Box, Button, Card, CardContent, Collapse, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useAnimalForm } from '../features/animal-create/model/useAnimalForm'
import type { Animal } from '../entities/animal/model/animalStore'

export default function CreateAnimalPage() {
  const form = useAnimalForm()
  return (
    <Box sx={{ py: 5, maxWidth: 750, mx: 'auto' }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>Создать объявление</Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Расскажите о потерянном или найденном животном. Поля со звёздочкой обязательны.
      </Typography>
      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
          <Box component="form" onSubmit={form.handleSubmit} noValidate>
            <Stack spacing={3}>
              <Collapse in={Boolean(form.error)}>
                {form.error && <Alert severity="error" role="alert">{form.error}</Alert>}
              </Collapse>
              <TextField required fullWidth label="Кличка животного" value={form.name}
                onChange={(event) => form.setName(event.target.value)} inputProps={{ maxLength: 120 }} />
              <TextField select fullWidth label="Вид животного" value={form.type}
                onChange={(event) => form.setType(event.target.value as Animal['type'])}>
                <MenuItem value="Кошка">Кошка</MenuItem>
                <MenuItem value="Собака">Собака</MenuItem>
              </TextField>
              <TextField select fullWidth label="Статус объявления" value={form.status}
                onChange={(event) => form.setStatus(event.target.value as Animal['status'])}>
                <MenuItem value="lost">Потерян</MenuItem>
                <MenuItem value="found">Найден</MenuItem>
              </TextField>
              <TextField required fullWidth label="Город" value={form.city}
                onChange={(event) => form.setCity(event.target.value)} inputProps={{ maxLength: 120 }} />
              <TextField required fullWidth multiline minRows={4} label="Описание животного"
                value={form.description} onChange={(event) => form.setDescription(event.target.value)} />
              <Box>
                <Typography sx={{ mb: 1, fontWeight: 600 }}>Фотография животного *</Typography>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={form.handlePhoto}
                  disabled={form.processing} aria-label="Загрузить фотографию животного" />
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  JPG, PNG или WebP, не более 5 МБ.
                </Typography>
                {form.processing && <Typography role="status" sx={{ mt: 2 }}>Обработка изображения…</Typography>}
                {form.photo && <Box component="img" src={form.photo} alt="Предпросмотр фотографии"
                  sx={{ display: 'block', mt: 2, width: '100%', maxWidth: 400, maxHeight: 300, objectFit: 'contain', borderRadius: 2 }} />}
              </Box>
              <Button type="submit" variant="contained" size="large" disabled={form.processing}>
                Опубликовать объявление
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
