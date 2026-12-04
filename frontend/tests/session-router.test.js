import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import {
  decodeSessionToken,
  useLoggedInUserStore
} from '../src/store/loggedInUser'
import router from '../src/router'

vi.mock('vue-toastification', () => ({
  useToast: () => ({
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn()
  })
}))

vi.mock('../src/views/home.vue', () => ({
  default: { template: '<div>Dashboard</div>' }
}))

vi.mock('../src/views/login.vue', () => ({
  default: { template: '<div>Login</div>' }
}))

vi.mock('../src/views/clientform.vue', () => ({
  default: { template: '<div>Client Form</div>' }
}))

vi.mock('../src/views/eventform.vue', () => ({
  default: { template: '<div>Event Form</div>' }
}))

vi.mock('../src/views/serviceform.vue', () => ({
  default: { template: '<div>Service Form</div>' }
}))

function makeToken(role = 'viewer', expired = false) {
  const header = btoa(JSON.stringify({
    alg: 'HS256',
    typ: 'JWT'
  }))

  const payload = btoa(JSON.stringify({
    name: 'Test User',
    role,
    orgId: '507f1f77bcf86cd799439011',
    exp: Math.floor(Date.now() / 1000) +
      (expired ? -60 : 3600)
  })).replace(/=+$/, '')

  return header.replace(/=+$/, '') +
    '.' + payload + '.testsignature'
}

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('session restoration', () => {
  it('rejects malformed tokens', () => {
    expect(decodeSessionToken('invalid')).toBeNull()
  })

  it('rejects expired tokens', () => {
    expect(decodeSessionToken(makeToken('viewer', true)))
      .toBeNull()
  })

  it('rejects unsupported roles', () => {
    expect(decodeSessionToken(makeToken('guest')))
      .toBeNull()
  })

  it('restores a valid session', () => {
    localStorage.setItem('authToken', makeToken('editor'))

    const store = useLoggedInUserStore()

    expect(store.restoreSession()).toBe(true)
    expect(store.isLoggedIn).toBe(true)
    expect(store.role).toBe('editor')

    store.clearSession()

    expect(store.isLoggedIn).toBe(false)
    expect(localStorage.getItem('authToken')).toBeNull()
  })
})

describe('router authorization', () => {
  it('redirects an unauthenticated user', async () => {
    await router.push('/login')
    await router.push('/clientform')

    expect(router.currentRoute.value.path).toBe('/login')
  })

  it.each(['/clientform', '/eventform', '/serviceform'])(
    'redirects a viewer from %s',
    async route => {
      localStorage.setItem('authToken', makeToken('viewer'))

      await router.push('/login')
      await router.push(route)

      expect(router.currentRoute.value.path).toBe('/')
    }
  )

  it('allows an editor to access the form', async () => {
    localStorage.setItem('authToken', makeToken('editor'))

    await router.push('/login')
    await router.push('/clientform')

    expect(router.currentRoute.value.path).toBe('/clientform')
  })
})
