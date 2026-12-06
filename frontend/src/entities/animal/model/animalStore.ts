/** Types matching the real FastAPI AnimalRead and AnimalCreate schemas (Lab 5). */
export interface Animal {
  id: number
  owner_id: number
  name: string
  type: 'Кошка' | 'Собака'
  status: 'lost' | 'found'
  city: string
  description: string
  photo_url: string | null
  created_at: string
}

export type AnimalInput = Pick<Animal, 'name' | 'type' | 'status' | 'city' | 'description' | 'photo_url'>
