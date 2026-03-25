import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { WalletProvider } from './context/WalletContext'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import MainLayout from './components/layout/MainLayout'
import NotificationCenter from './components/common/NotificationCenter'
import Home from './pages/Home'
import Upload from './pages/Upload'
import Marketplace from './pages/Marketplace'
import ContentDetail from './pages/ContentDetail'
import Checkout from './pages/Checkout'
import MyContent from './pages/MyContent'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import Login from './pages/Login'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Router>
      <WalletProvider>
        <AuthProvider>
          <NotificationProvider>
            <Routes>
              <Route path="/login" element={<Login />} />

              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/upload" element={<Upload />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/content/:id" element={<ContentDetail />} />
                <Route path="/checkout/:id" element={<Checkout />} />
                <Route path="/my-content" element={<MyContent />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile/:address" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>

            <NotificationCenter />
          </NotificationProvider>
        </AuthProvider>
      </WalletProvider>
    </Router>
  )
}

export default App
