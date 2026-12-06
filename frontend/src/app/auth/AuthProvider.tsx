import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { API_BASE, readResponse, ApiError } from '../../shared/api/config'

export interface SessionUser { id: number; full_name: string; email: string; created_at: string }
interface TokenPair {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  refresh_expires_in: number
  user: SessionUser
}
interface AuthContextType {
  user: SessionUser | null
  ready: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  request: <T>(path: string, options?: RequestInit) => Promise<T>
  updateUser: (user: SessionUser) => void
}
const AuthContext = createContext<AuthContextType | null>(null)
const KEY = 'lostpets_refresh_v4'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [ready, setReady] = useState(false)
  const accessRef = useRef<string | null>(null)
  const inFlight = useRef<Promise<string | null> | null>(null)

  const clear = useCallback(() => {
    accessRef.current = null
    sessionStorage.removeItem(KEY)
    setUser(null)
  }, [])

  const accept = useCallback((data: TokenPair) => {
    accessRef.current = data.access_token
    sessionStorage.setItem(KEY, data.refresh_token)
    setUser(data.user)
  }, [])

  const refresh = useCallback((): Promise<string | null> => {
    if (inFlight.current) return inFlight.current
    const old = sessionStorage.getItem(KEY)
    if (!old) return Promise.resolve(null)
    const task = (async () => {
      try {
        const response = await fetch(`${API_BASE}/api/auth/refresh`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: old }),
        })
        const data = await readResponse<TokenPair>(response)
        accept(data)
        return data.access_token
      } catch {
        clear()
        return null
      }
    })()
    inFlight.current = task
    void task.finally(() => { inFlight.current = null })
    return task
  }, [accept, clear])

  useEffect(() => {
    void refresh().finally(() => setReady(true))
  }, [refresh])

  const login = useCallback(async (email: string, password: string) => {
    let response: Response
    try {
      response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
    } catch { throw new ApiError(0, 'Нет связи с FastAPI. Запустите backend на порту 8000.') }
    accept(await readResponse<TokenPair>(response))
  }, [accept])

  const register = useCallback(async (full_name: string, email: string, password: string) => {
    let response: Response
    try {
      response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name, email, password }),
      })
    } catch { throw new ApiError(0, 'Нет связи с FastAPI. Запустите backend на порту 8000.') }
    accept(await readResponse<TokenPair>(response))
  }, [accept])

  const request = useCallback(async <T,>(path: string, options: RequestInit = {}): Promise<T> => {
    const doFetch = (token: string | null) => {
      const headers = new Headers(options.headers)
      if (token) headers.set('Authorization', `Bearer ${token}`)
      if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
      return fetch(`${API_BASE}${path}`, { ...options, headers })
    }
    let response: Response
    try { response = await doFetch(accessRef.current) }
    catch { throw new ApiError(0, 'Нет связи с FastAPI. Проверьте запуск backend на порту 8000.') }
    if (response.status === 401 && sessionStorage.getItem(KEY)) {
      const token = await refresh()
      if (token) response = await doFetch(token)
    }
    return readResponse<T>(response)
  }, [refresh])

  const logout = useCallback(async () => {
    // Rotate once first: both refresh and access will be current even if access expired.
    await refresh()
    const old = sessionStorage.getItem(KEY)
    if (old) {
      try {
        await request<void>('/api/auth/logout', {
          method: 'POST', body: JSON.stringify({ refresh_token: old }),
        })
      } catch { /* Still wipe the client session if server unavailable. */ }
    }
    clear()
  }, [clear, refresh, request])

  return <AuthContext.Provider value={{user, ready, login, register, logout, request, updateUser: setUser}}>
    {children}
  </AuthContext.Provider>
}

export function useAuth(): AuthContextType {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
