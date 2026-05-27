import axios, { type AxiosResponse, type Method } from 'axios'
import { AuthService } from './auth.service'
import type { AuthModel } from '../models/auth.model'

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

const client = axios.create({
  baseURL,
  headers: { Accept: 'application/json' },
})

export class DataService {
  static async useAxios<T>(
    url: string,
    method: Method = 'GET',
    payload: unknown = {},
    retry = true,
  ): Promise<AxiosResponse<T>> {
    const accessToken = AuthService.getAccessToken()
    const response = await client.request<T>({
      url,
      method,
      data: payload,
      validateStatus: () => true,
      headers: {
        Accept: 'application/json',
        Authorization: accessToken ? `Bearer ${accessToken}` : '',
      },
    })

    if (response.status === 403 && retry) {
      const newAccess = await this.refreshAccessToken()
      if (newAccess) {
        return await this.useAxios<T>(url, method, payload, false)
      }
    }

    if (response.status >= 400) {
      const message = (response.data as { message?: string })?.message
      throw new Error(message ?? `Status code: ${response.status}`)
    }

    return response
  }

  private static async refreshAccessToken(): Promise<string | null> {
    const refreshToken = AuthService.getRefreshToken()
    if (!refreshToken) return null

    const response = await client.request<AuthModel>({
      url: '/user/refresh',
      method: 'POST',
      validateStatus: () => true,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${refreshToken}`,
      },
    })

    if (response.status === 200) {
      AuthService.saveAuth(response.data)
      return response.data.access
    }

    AuthService.clearAuth()
    return null
  }
}
