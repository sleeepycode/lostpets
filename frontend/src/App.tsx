import { Route, Routes } from 'react-router'
import AppShell from './app/layout/AppShell'
import ProtectedRoute from './app/auth/ProtectedRoute'
import HomePage from './pages/HomePage'
import AnimalsPage from './pages/AnimalsPage'
import AnimalDetailsPage from './pages/AnimalDetailsPage'
import EditAnimalPage from './pages/EditAnimalPage'
import CreateAnimalPage from './pages/CreateAnimalPage'
import SearchPhotoPage from './pages/SearchPhotoPage'
import NotFoundPage from './pages/NotFoundPage'
import AuthPage from './pages/AuthPage'
import ProfilePage from './pages/ProfilePage'

export default function App() {
  return <AppShell><Routes>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/animals" element={<AnimalsPage/>}/>
    <Route path="/animals/:id/edit" element={<ProtectedRoute><EditAnimalPage/></ProtectedRoute>}/>
    <Route path="/animals/:id" element={<AnimalDetailsPage/>}/>
    <Route path="/create" element={<ProtectedRoute><CreateAnimalPage/></ProtectedRoute>}/>
    <Route path="/search" element={<SearchPhotoPage/>}/>
    <Route path="/auth" element={<AuthPage/>}/>
    <Route path="/profile" element={<ProtectedRoute><ProfilePage/></ProtectedRoute>}/>
    <Route path="*" element={<NotFoundPage/>}/>
  </Routes></AppShell>
}
