import { DataService } from './data.service'
import { AuthService } from './auth.service'
import type { AuthResponse, LoginDto, SignupDto } from '../models/auth.model'
import type { ProfileResponse, UserModel } from '../models/user.model'

export class UserService {
  static async signup(dto: SignupDto): Promise<{ email: string }> {
    const res = await DataService.useAxios<{ email: string }>('/user/signup', 'POST', dto)
    return res.data
  }

  static async login(dto: LoginDto): Promise<AuthResponse> {
    const res = await DataService.useAxios<AuthResponse>('/user/login', 'POST', dto)
    AuthService.saveAuth(res.data)
    return res.data
  }

  static getMe() {
    return DataService.useAxios<UserModel>('/user/me')
  }

  static getProfile() {
    return DataService.useAxios<ProfileResponse>('/user/profile')
  }

  static updateDetails(
    patch: Partial<Pick<UserModel, 'firstName' | 'lastName' | 'favoriteGenre'>>,
  ) {
    return DataService.useAxios<UserModel>('/user/details', 'PUT', patch)
  }

  static updatePassword(oldPassword: string, newPassword: string) {
    return DataService.useAxios<{ email: string }>('/user/password', 'PUT', {
      oldPassword,
      newPassword,
    })
  }
}
