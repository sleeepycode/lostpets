import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material'

interface DataStateProps {
  loading: boolean
  error: string
  empty: boolean
  onRetry?: () => void
  emptyText?: string
}

export default function DataState({ loading, error, empty, onRetry, emptyText = 'Объявлений пока нет.' }: DataStateProps) {
  if (loading) {
    return (
      <Box role="status" aria-label="Загрузка объявлений" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8, gap: 2 }}>
        <CircularProgress size={28} /> <Typography>Загрузка объявлений…</Typography>
      </Box>
    )
  }
  if (error) {
    return <Box sx={{ py: 3 }}><Alert severity="error" action={onRetry ? <Button onClick={onRetry} color="inherit" size="small">Повторить</Button> : undefined}>{error}</Alert></Box>
  }
  if (empty) {
    return <Alert severity="info" sx={{ my: 3 }}>{emptyText}</Alert>
  }
  return null
}
