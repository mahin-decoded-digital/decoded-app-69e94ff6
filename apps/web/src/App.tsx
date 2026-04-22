import { useEffect } from "react"
import { Routes, Route } from "react-router-dom"
import { Layout } from "./components/Layout"
import { ProtectedRoute } from "./components/ProtectedRoute"

import Home from "./pages/Home"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Wallet from "./pages/Wallet"
import Locations from "./pages/Locations"
import AdminDashboard from "./pages/AdminDashboard"
import { useAppStore } from "@/stores/useAppStore"

export default function App() {
  const fetchData = useAppStore(s => s.fetchData)
  
  useEffect(() => {
    fetchData()
  }, [])

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/wallet" element={
          <ProtectedRoute>
            <Wallet />
          </ProtectedRoute>
        } />
        
        <Route path="/scan-test" element={
          <ProtectedRoute>
            <Locations />
          </ProtectedRoute>
        } />
        
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin', 'steward']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        <Route path="*" element={
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">404</h1>
            <p className="text-lg text-slate-600 mb-8">Page not found.</p>
          </div>
        } />
      </Routes>
    </Layout>
  )
}