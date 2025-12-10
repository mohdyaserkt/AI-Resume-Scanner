import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { Toaster as SonnerToaster } from './components/ui/sonner'

 
import Layout from './components/layout/Layout'

 
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ScanHistory from './pages/ScanHistory'
import ScanDetails from './pages/ScanDetails'
 
 

 
import ProtectedRoute from './components/auth/ProtectedRoute'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
         
          <div className="min-h-screen bg-background">
            <Routes>
               
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
               
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/history" element={
                <ProtectedRoute>
                  <Layout>
                    <ScanHistory />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/scan/:id" element={
                <ProtectedRoute>
                  <Layout>
                    <ScanDetails />
                  </Layout>
                </ProtectedRoute>
              } />
              
              
              
               
               
            </Routes>
            
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: 'hsl(var(--background))',
                  color: 'hsl(var(--foreground))',
                  border: '1px solid hsl(var(--border))',
                },
              }}
            />
            <SonnerToaster />
          </div>
         
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App