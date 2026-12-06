import { Alert, Box, Button, Card, CardContent, Collapse, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useAnimalForm } from '../features/animal-create/model/useAnimalForm'
import type { Animal } from '../entities/animal/model/animalStore'

export default function CreateAnimalPage() {
  const form = useAnimalForm()
  return <Box sx={{py:5,maxWidth:750,mx:'auto'}}>
    <Typography variant="h4" sx={{fontWeight:700,mb:2}}>Создать объявление</Typography>
    <Typography color="text.secondary" sx={{mb:4}}>Новое объявление будет сохранено в PostgreSQL от вашего имени.</Typography>
    <Card sx={{borderRadius:3}}><CardContent sx={{p:{xs:2,sm:4}}}>
      <Box component="form" onSubmit={form.handleSubmit} noValidate><Stack spacing={3}>
        <Collapse in={Boolean(form.error)}>{form.error && <Alert severity="error">{form.error}</Alert>}</Collapse>
        <TextField required fullWidth label="Кличка" value={form.name} onChange={e=>form.setName(e.target.value)} inputProps={{maxLength:120}}/>
        <TextField select fullWidth label="Вид" value={form.type} onChange={e=>form.setType(e.target.value as Animal['type'])}>
          <MenuItem value="Кошка">Кошка</MenuItem><MenuItem value="Собака">Собака</MenuItem></TextField>
        <TextField select fullWidth label="Статус" value={form.status} onChange={e=>form.setStatus(e.target.value as Animal['status'])}>
          <MenuItem value="lost">Потерян</MenuItem><MenuItem value="found">Найден</MenuItem></TextField>
        <TextField required fullWidth label="Город" value={form.city} onChange={e=>form.setCity(e.target.value)} inputProps={{maxLength:120}}/>
        <TextField required fullWidth multiline minRows={4} label="Описание" value={form.description} onChange={e=>form.setDescription(e.target.value)} inputProps={{maxLength:5000}}/>
        <Box><Typography sx={{mb:1,fontWeight:600}}>Фотография *</Typography>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={form.handlePhoto} disabled={form.processing} aria-label="Загрузить фотографию" />
          <Typography variant="body2" color="text.secondary">JPG, PNG, WebP до 5 МБ</Typography>
          {form.photo && <Box component="img" src={form.photo} alt="Предпросмотр" sx={{display:'block',mt:2,maxWidth:'100%',maxHeight:280,borderRadius:2}}/>}</Box>
        <Button type="submit" variant="contained" size="large" disabled={form.processing}>{form.processing?'Сохраняем…':'Опубликовать объявление'}</Button>
      </Stack></Box>
    </CardContent></Card>
  </Box>
}
