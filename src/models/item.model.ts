import type { GameModel } from './game.model'

export interface ItemModel {
  invoiceItemId: number
  rawgGameId: number
  pricePerItem: number
  count: number
  createdAt: string
  updatedAt: string | null
  game: GameModel | null
}
