import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import apiClient from '../services/api'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('auth_token'))
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  // Initialize token and user from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('auth_token')
    if (savedToken) {
      setToken(savedToken)
      // Optionally verify token is valid by calling profile endpoint
      verifyAndLoadProfile(savedToken)
    }
  }, [])

  const verifyAndLoadProfile = async (authToken) => {
    try {
      const profileRes = await apiClient.get('/auth/profile', {
        headers: { Authorization: `Bearer ${authToken}` }
      })
      setUser(profileRes.data)
    } catch (err) {
      console.log('Token validation failed, clearing auth')
      localStorage.removeItem('auth_token')
      setToken(null)
    }
  }

  const login = useCallback(async (account) => {
    try {
      setIsLoading(true)
      setError(null)

      // Get nonce from backend
      const nonceRes = await apiClient.post('/auth/nonce', { address: account })
      const nonce = nonceRes.data.nonce

      // Request signature from user
      const message = `Sign this message to login to CreatorChain\n\nNonce: ${nonce}`
      const signature = await window.ethereum.request({
        method: 'personal_sign',
        params: [message, account],
      })

      // Verify signature and get token
      const loginRes = await apiClient.post('/auth/verify', {
        address: account,
        signature,
        nonce,
      })

      const { token, user } = loginRes.data
      localStorage.setItem('auth_token', token)
      setToken(token)
      setUser(user)

      return user
    } catch (err) {
      setError(err.response?.data?.message || err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('auth_token')
    setToken(null)
    setUser(null)
    setError(null)
  }, [])

  const value = {
    user,
    token,
    isLoading,
    error,
    isAuthenticated: !!token,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
