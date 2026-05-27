export interface GameGenre {
  id: number
  name: string
  slug: string
}

export interface GamePlatformRef {
  platform: {
    id: number
    name: string
    slug: string
  }
}

export interface GameModel {
  id: number
  slug: string
  name: string
  description?: string
  description_raw?: string
  released: string | null
  rating: number
  metacritic: number | null
  background_image: string | null
  genres: GameGenre[]
  platforms: GamePlatformRef[]
  publishers?: GamePublisher[]
  price: number
}

export interface GamePublisher {
  id: number
  name: string
  slug: string
}

export interface FilterItem {
  id: number
  name: string
  slug: string
}

export interface GameScreenshot {
  id: number
  image: string
}

export interface GameMovie {
  id: number
  name: string
  preview: string
  data: {
    '480': string
    max: string
  }
}

export interface GameListResponse {
  count: number
  results: GameModel[]
}
