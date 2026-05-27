import { ref, readonly } from 'vue'
import type { AuthModel } from '../models/auth.model'

const AUTH_KEY = '1up_auth'

function readStored(): AuthModel | null {
  const raw = localStorage.getItem(AUTH_KEY)
  return raw ? (JSON.parse(raw) as AuthModel) : null
}

const _loggedIn = ref(localStorage.getItem(AUTH_KEY) !== null)
const _email    = ref<string | null>(readStored()?.email ?? null)

export const loggedIn  = readonly(_loggedIn)
export const userEmail = readonly(_email)

export class AuthService {
  static getAuth(): AuthModel | null {
    return readStored()
  }

  static saveAuth(auth: AuthModel): void {
    localStorage.setItem(AUTH_KEY, JSON.stringify(auth))
    _loggedIn.value = true
    _email.value    = auth.email
  }

  static clearAuth(): void {
    localStorage.removeItem(AUTH_KEY)
    _loggedIn.value = false
    _email.value    = null
  }

  static getAccessToken(): string | null {
    return readStored()?.access ?? null
  }

  static getRefreshToken(): string | null {
    return readStored()?.refresh ?? null
  }

  static getEmail(): string | null {
    return readStored()?.email ?? null
  }

  static isLoggedIn(): boolean {
    return localStorage.getItem(AUTH_KEY) !== null
  }
}
