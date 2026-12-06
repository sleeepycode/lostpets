export const API_BASE = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); this.name = 'ApiError' }
}

export async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let detail = `Ошибка сервера (${response.status})`
    try {
      const payload: { detail?: string | { msg?: string }[] } = await response.json()
      if (typeof payload.detail === 'string') detail = payload.detail
      else if (Array.isArray(payload.detail)) detail = payload.detail.map((item) => item.msg || 'Некорректное поле').join('; ')
    } catch { /* response may not be JSON */ }
    throw new ApiError(response.status, detail)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
