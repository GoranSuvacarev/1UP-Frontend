import type { ItemModel } from './item.model'

export interface InvoiceUser {
  firstName: string
  lastName: string
  email: string
}

export interface InvoiceModel {
  invoiceId: number
  pursId: string | null
  pursCounter: string | null
  pursTime: string | null
  createdAt: string
  items: ItemModel[]
  user?: InvoiceUser
}
