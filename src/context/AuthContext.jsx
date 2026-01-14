import { createContext, useContext, useEffect, useState } from 'react'
import { getMe, login as apiLogin, logout as apiLogout, signup as apiSignup, updateMe } from '../services/authApi.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        const data = await getMe()
        if (isMounted && data?.user) {
          setUser(data.user)
        }
      } catch (error) {
        // ignore other errors (401 is handled in getMe)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [])

  const login = async (payload) => {
    const data = await apiLogin(payload)
    if (data?.user) setUser(data.user)
    return data.user
  }

  const signup = async (payload) => {
    const data = await apiSignup(payload)
    if (data?.user) setUser(data.user)
    return data.user
  }

  const logout = async () => {
    try {
      await apiLogout()
    } catch (error) {
      // ignore
    }
    setUser(null)
  }

  const updateProfile = async (fields) => {
    const data = await updateMe(fields)
    if (data?.user) setUser(data.user)
    return data.user
  }

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
