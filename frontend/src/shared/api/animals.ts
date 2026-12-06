import type { Animal, AnimalInput } from '../../entities/animal/model/animalStore'

type Caller = <T>(path: string, options?: RequestInit) => Promise<T>

export async function fetchAnimals(request: Caller): Promise<Animal[]> {
  return request<Animal[]>('/api/animals?limit=100')
}

export async function fetchAnimal(request: Caller, id: number): Promise<Animal> {
  return request<Animal>(`/api/animals/${id}`)
}

export async function addAnimal(request: Caller, data: AnimalInput): Promise<Animal> {
  return request<Animal>('/api/animals', {method:'POST', body:JSON.stringify(data)})
}

export async function editAnimal(request: Caller, id: number, data: Partial<AnimalInput>): Promise<Animal> {
  return request<Animal>(`/api/animals/${id}`, {method:'PATCH', body:JSON.stringify(data)})
}

export async function deleteAnimal(request: Caller, id: number): Promise<void> {
  return request<void>(`/api/animals/${id}`, {method:'DELETE'})
}

export async function uploadImage(request: Caller, dataUrl: string): Promise<string> {
  // prepareImage converted the user file to a smaller JPEG data URL.
  const blob = await (await fetch(dataUrl)).blob()
  const form = new FormData()
  form.append('file', blob, 'pet.jpg')
  const result = await request<{photo_url: string}>('/api/photos', {method:'POST', body:form})
  return result.photo_url
}
