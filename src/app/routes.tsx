import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './layout'
import HomePage from '../pages/HomePage'

// Non-home pages load on demand to keep the first download small.
const BookPage     = lazy(() => import('../pages/BookPage'))
const GalleryPage  = lazy(() => import('../pages/GalleryPage'))
const ShopPage     = lazy(() => import('../pages/ShopPage'))
const ServicesPage = lazy(() => import('../pages/ServicesPage'))
const ContactPage  = lazy(() => import('../pages/ContactPage'))
const KvkkPage     = lazy(() => import('../pages/KvkkPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))
const AdminPage    = lazy(() => import('../pages/admin/AdminPage'))

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/book" element={<BookPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/kvkk" element={<KvkkPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
