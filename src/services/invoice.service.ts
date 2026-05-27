import { DataService } from './data.service'
import type { InvoiceModel } from '../models/invoice.model'

export class InvoiceService {
  static getCart() {
    return DataService.useAxios<InvoiceModel>('/invoice/cart')
  }

  static addToCart(rawgGameId: number) {
    return DataService.useAxios<InvoiceModel>(`/invoice/cart/add/${rawgGameId}`, 'PUT')
  }

  static removeItem(invoiceItemId: number) {
    return DataService.useAxios<InvoiceModel>(`/invoice/cart/${invoiceItemId}`, 'DELETE')
  }

  static pay() {
    return DataService.useAxios<InvoiceModel>('/invoice/pay', 'PUT')
  }

  static getDetails(invoiceId: number | string) {
    return DataService.useAxios<InvoiceModel>(`/invoice/${invoiceId}`)
  }

  static getOwnedIds() {
    return DataService.useAxios<number[]>('/invoice/owned-ids')
  }

  static getCartGameIds() {
    return DataService.useAxios<number[]>('/invoice/cart-game-ids')
  }
}
