import { Box, CircularProgress } from '@mui/material'
import { Navigate, useLocation } from 'react-router'
import type { ReactNode } from 'react'
import { useAuth } from './AuthProvider'

export default function ProtectedRoute({children}: {children: ReactNode}) {
  const {user, ready} = useAuth()
  const location = useLocation()
  if (!ready) return <Box sx={{py: 8, textAlign: 'center'}}><CircularProgress /></Box>
  if (!user) return <Navigate to="/auth" replace state={{from: location.pathname}} />
  return <>{children}</>
}
