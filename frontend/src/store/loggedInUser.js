import { defineStore } from 'pinia'
import { useToast } from 'vue-toastification'
import {
  loginUser,
  logoutUser,
  setAuthHeader
} from '../api/api'
import jwtDecode from 'jwt-decode'

const toast = useToast()

export function decodeSessionToken(token) {
  if (typeof token !== 'string') {
    return null
  }

  if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) {
    return null
  }

  try {
    const decoded = jwtDecode(token)
    const header = jwtDecode(token, { header: true })

    if (
      header.alg !== 'HS256' ||
      !Number.isFinite(decoded.exp) ||
      decoded.exp <= Date.now() / 1000 ||
      typeof decoded.name !== 'string' ||
      !decoded.name.trim() ||
      !['editor', 'viewer'].includes(decoded.role) ||
      typeof decoded.orgId !== 'string' ||
      !/^[a-fA-F0-9]{24}$/.test(decoded.orgId)
    ) {
      return null
    }

    return decoded
  } catch {
    return null
  }
}

export const useLoggedInUserStore = defineStore('loggedInUser', {
  state: () => ({
    name: '',
    role: '',
    orgId: '',
    isLoggedIn: false
  }),

  actions: {
    clearSession() {
      logoutUser()

      this.$patch({
        name: '',
        role: '',
        orgId: '',
        isLoggedIn: false
      })
    },

    restoreSession() {
      const token = localStorage.getItem('authToken')
      const decoded = decodeSessionToken(token)

      if (!decoded) {
        this.clearSession()
        return false
      }

      setAuthHeader(token)

      this.$patch({
        name: decoded.name,
        role: decoded.role,
        orgId: decoded.orgId,
        isLoggedIn: true
      })

      return true
    },

    async login(username, password) {
      try {
        await loginUser(username, password)

        if (!this.restoreSession()) {
          throw new Error('Invalid login session')
        }

        await this.$router.replace('/')
        toast.success('Login successful!')
      } catch (error) {
        this.clearSession()
        toast.error(error.message || 'Login failed')
      }
    },

    async logout() {
      this.clearSession()

      await this.$router.replace('/login')

      toast.info('You have been logged out!')
    }
  }
})
