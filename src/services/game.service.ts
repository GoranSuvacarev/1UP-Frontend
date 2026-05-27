import { DataService } from './data.service'
import type {
  GameModel,
  GameListResponse,
  FilterItem,
  GameScreenshot,
  GameMovie,
} from '../models/game.model'

export interface GameFilters {
  search?: string
  genres?: string
  platforms?: string
  page?: number
  page_size?: number
}

export class GameService {
  static getAllGames(filters: GameFilters = {}) {
    const params = new URLSearchParams()
    if (filters.search)    params.set('search',    filters.search)
    if (filters.genres)    params.set('genres',    filters.genres)
    if (filters.platforms) params.set('platforms', String(filters.platforms))
    if (filters.page)      params.set('page',      String(filters.page))
    if (filters.page_size) params.set('page_size', String(filters.page_size))
    const qs = params.toString()
    return DataService.useAxios<GameListResponse>(`/game${qs ? `?${qs}` : ''}`)
  }

  static getById(id: number | string) {
    return DataService.useAxios<GameModel>(`/game/${id}`)
  }

  static getGenres() {
    return DataService.useAxios<FilterItem[]>('/game/genres')
  }

  static getPlatforms() {
    return DataService.useAxios<FilterItem[]>('/game/platforms')
  }

  static getSimilar(id: number | string) {
    return DataService.useAxios<GameModel[]>(`/game/${id}/similar`)
  }

  static getScreenshots(id: number | string) {
    return DataService.useAxios<GameScreenshot[]>(`/game/${id}/screenshots`)
  }

  static getMovies(id: number | string) {
    return DataService.useAxios<GameMovie[]>(`/game/${id}/movies`)
  }
}
