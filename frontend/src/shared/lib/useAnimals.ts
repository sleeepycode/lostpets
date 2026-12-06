import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../app/auth/AuthProvider'
import { fetchAnimals } from '../api/animals'
import type { Animal } from '../../entities/animal/model/animalStore'

/** Real network-backed loading. All successful results originate in PostgreSQL. */
export function useAnimals() {
  const {request} = useAuth()
  const [animals, setAnimals] = useState<Animal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  const retry = useCallback(() => setVersion(v => v + 1), [])
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    void fetchAnimals(request).then(result => {
      if (active) setAnimals(result)
    }).catch((e: unknown) => {
      if (active) {setAnimals([]); setError(e instanceof Error ? e.message : 'Ошибка загрузки объявлений')}
    }).finally(() => {if (active) setLoading(false)})
    return () => {active = false}
  }, [request, version])

  return {animals, loading, error, retry}
}
