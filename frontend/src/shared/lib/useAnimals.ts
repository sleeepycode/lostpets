import { useCallback, useEffect, useState } from 'react'
import { getAnimals, STORAGE_KEY } from '../../entities/animal/model/animalStore'
import type { Animal } from '../../entities/animal/model/animalStore'

/** Демонстрационная асинхронная загрузка. В ЛР3 backend не обязателен.
 * В будущем здесь можно заменить чтение localStorage на fetch('/api/animals').
 */
export function useAnimals() {
  const [animals, setAnimals] = useState<Animal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshIndex, setRefreshIndex] = useState(0)

  const retry = useCallback(() => {
    setLoading(true)
    setError('')
    setRefreshIndex((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true
    // Имитация задержки позволяет показать реальное состояние загрузки в прототипе.
    const timer = window.setTimeout(() => {
      if (!active) return
      try {
        // Ошибка повреждённого JSON показывается пользователю, а не замалчивается.
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const parsed: unknown = JSON.parse(raw)
          if (!Array.isArray(parsed)) throw new Error('Некорректный формат сохранённых объявлений')
        }
        setAnimals(getAnimals())
        setError('')
      } catch {
        setAnimals([])
        setError('Не удалось загрузить объявления из хранилища браузера.')
      } finally {
        setLoading(false)
      }
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [refreshIndex])

  return { animals, loading, error, retry }
}
