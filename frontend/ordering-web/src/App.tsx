import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from '../src/components/Layout'
import Login from '../src/pages/Login'
import Dashboard from '../src/pages/Dashboard'
import Orders from '../src/pages/Orders'
import Tankers from '../src/pages/Tankers'
import Trips from '../src/pages/Trips'
import Users from '../src/pages/Users'
import NotFound from '../src/pages/NotFound'
import { AuthProvider } from './hooks/useAuth'
import ProtectedRoute from './components/ProtectedRoute'


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Layout>
                  <Orders />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/tankers"
            element={
              <ProtectedRoute>
                <Layout>
                  <Tankers />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/trips"
            element={
              <ProtectedRoute>
                <Layout>
                  <Trips />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <Layout>
                  <Users />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}