import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import OwnerDashboard from './pages/OwnerDashboard'
import StaffPanel from './pages/StaffPanel'
import CustomerJoin from './pages/CustomerJoin'
import Analytics from './pages/Analytics'

function RequireAuth({ children, role }: { children: React.ReactElement; role?: string }) {
  const { user, loading } = useAuthStore()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { fetchMe } = useAuthStore()

  useEffect(() => { fetchMe() }, [fetchMe])

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#0f1d30', color: '#f0f4fc', border: '1px solid rgba(255,255,255,0.1)', fontSize: 13 },
        }}
      />
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/join/:slug" element={<CustomerJoin />} />
        <Route path="/dashboard" element={
          <RequireAuth role="owner"><OwnerDashboard /></RequireAuth>
        } />
        <Route path="/staff" element={
          <RequireAuth><StaffPanel /></RequireAuth>
        } />
        <Route path="/analytics" element={
          <RequireAuth role="owner"><Analytics /></RequireAuth>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
