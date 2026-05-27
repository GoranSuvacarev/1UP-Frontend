export type Gender = 'M' | 'F' | 'O'

export interface LoginDto {
  email: string
  password: string
}

export interface SignupDto {
  firstName: string
  lastName: string
  gender: Gender
  email: string
  password: string
  favoriteGenre?: string | null
}

export interface AuthModel {
  access: string
  refresh: string
  email: string
}

export type AuthResponse = AuthModel
