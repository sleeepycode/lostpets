import { Box, Button, MenuItem, TextField } from '@mui/material'
import type { Animal } from '../../../entities/animal/model/animalStore'

export type TypeFilter = 'all' | Animal['type']
export type StatusFilter = 'all' | Animal['status']

interface AnimalFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  type: TypeFilter
  onTypeChange: (value: TypeFilter) => void
  status: StatusFilter
  onStatusChange: (value: StatusFilter) => void
  onReset: () => void
}

export default function AnimalFilters(props: AnimalFiltersProps) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr auto' }, gap: 2, mb: 4, alignItems: 'start' }}>
      <TextField fullWidth label="Поиск по кличке, городу или виду" value={props.search}
        onChange={(event) => props.onSearchChange(event.target.value)} />
      <TextField select fullWidth label="Вид" value={props.type}
        onChange={(event) => props.onTypeChange(event.target.value as TypeFilter)}>
        <MenuItem value="all">Все виды</MenuItem>
        <MenuItem value="Кошка">Кошки</MenuItem>
        <MenuItem value="Собака">Собаки</MenuItem>
      </TextField>
      <TextField select fullWidth label="Статус" value={props.status}
        onChange={(event) => props.onStatusChange(event.target.value as StatusFilter)}>
        <MenuItem value="all">Все статусы</MenuItem>
        <MenuItem value="lost">Потерян</MenuItem>
        <MenuItem value="found">Найден</MenuItem>
      </TextField>
      <Button onClick={props.onReset} variant="outlined" sx={{ minHeight: 56 }}>Сбросить</Button>
    </Box>
  )
}
