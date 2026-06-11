import { Routes, Route } from 'react-router-dom'
import { RequireAuth } from './auth/RequireAuth'
import { RequireRole } from './auth/RequireRole'
import { AppLayout } from './layout/AppLayout'

import { Login } from './pages/auth/Login'
import { Register } from './pages/auth/Register'
import { Recover } from './pages/auth/Recover'
import { Home } from './pages/home/Home'
import { Catalog } from './pages/activities/Catalog'
import { CreateWizard } from './pages/activities/CreateWizard'
import { EventDetail } from './pages/activities/EventDetail'
import { MapPage } from './pages/map/MapPage'
import { MyBooks } from './pages/books/MyBooks'
import { BookDetail } from './pages/books/BookDetail'
import { Marketplace } from './pages/exchange/Marketplace'
import { MyListings } from './pages/exchange/MyListings'
import { Offers } from './pages/exchange/Offers'
import { Profile } from './pages/profile/Profile'
import { AvatarCustomizer } from './pages/profile/AvatarCustomizer'
import { UserManagement } from './pages/admin/UserManagement'
import { StyleGuide } from './pages/dev/StyleGuide'
import { NotFound } from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      {/* public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/recover" element={<Recover />} />
      {/* dev only */}
      <Route path="/dev/styleguide" element={<StyleGuide />} />

      {/* authenticated, inside the shell */}
      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Catalog />} />
        <Route path="/events/new" element={<CreateWizard />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/books" element={<MyBooks />} />
        <Route path="/books/:isbn" element={<BookDetail />} />
        <Route path="/exchange" element={<Marketplace />} />
        <Route path="/exchange/listings" element={<MyListings />} />
        <Route path="/exchange/offers" element={<Offers />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/profile/:id/avatar" element={<AvatarCustomizer />} />
        <Route
          path="/admin"
          element={
            <RequireRole role="SYSADMIN">
              <UserManagement />
            </RequireRole>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
