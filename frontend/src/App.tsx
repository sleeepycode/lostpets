import { Route, Routes } from 'react-router'
import AppShell from './app/layout/AppShell'
import HomePage from './pages/HomePage'
import AnimalsPage from './pages/AnimalsPage'
import AnimalDetailsPage from './pages/AnimalDetailsPage'
import CreateAnimalPage from './pages/CreateAnimalPage'
import SearchPhotoPage from './pages/SearchPhotoPage'
import NotFoundPage from './pages/NotFoundPage'

// BrowserRouter подключён один раз в main.tsx.
// Здесь описано соответствие URL и компонента страницы.
export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/animals" element={<AnimalsPage />} />
        <Route path="/animals/:id" element={<AnimalDetailsPage />} />
        <Route path="/create" element={<CreateAnimalPage />} />
        <Route path="/search" element={<SearchPhotoPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppShell>
  )
}
