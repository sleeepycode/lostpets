import { useState } from 'react'
import { Box, Fade, Typography } from '@mui/material'
import AnimalCard from '../entities/animal/ui/AnimalCard'
import AnimalFilters from '../features/animal-search/ui/AnimalFilters'
import type { StatusFilter, TypeFilter } from '../features/animal-search/ui/AnimalFilters'
import { useAnimals } from '../shared/lib/useAnimals'
import DataState from '../shared/ui/DataState'

export default function AnimalsPage() {
  const { animals, loading, error, retry } = useAnimals()
  const [search, setSearch] = useState('')
  const [type, setType] = useState<TypeFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const query = search.toLowerCase().trim()

  const filteredAnimals = animals.filter((animal) =>
    (type === 'all' || animal.type === type) &&
    (status === 'all' || animal.status === status) &&
    [animal.name, animal.city, animal.type].some((value) => value.toLowerCase().includes(query))
  )

  const reset = () => { setSearch(''); setType('all'); setStatus('all') }
  return (
    <Box sx={{ py: 5 }}>
      <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>Объявления о животных</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Найдите потерянного питомца или помогите найденному животному вернуться домой.</Typography>
      <AnimalFilters search={search} onSearchChange={setSearch} type={type} onTypeChange={setType}
        status={status} onStatusChange={setStatus} onReset={reset} />
      <DataState loading={loading} error={error} empty={!filteredAnimals.length} onRetry={retry}
        emptyText="По вашему запросу объявления не найдены." />
      {!loading && !error && filteredAnimals.length > 0 && (
        <Fade in timeout={350}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 3 }}>
            {filteredAnimals.map((animal) => <AnimalCard key={animal.id} animal={animal} />)}
          </Box>
        </Fade>
      )}
    </Box>
  )
}
