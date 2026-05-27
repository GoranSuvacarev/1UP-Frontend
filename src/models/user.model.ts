import type { Gender } from './auth.model'
import type { InvoiceModel } from './invoice.model'

export interface UserModel {
  userId: number
  firstName: string
  lastName: string
  gender: Gender
  email: string
  favoriteGenre: string | null
  createdAt: string
  deletedAt: string | null
}

export interface ProfileResponse {
  user: UserModel
  invoices: InvoiceModel[]
}
