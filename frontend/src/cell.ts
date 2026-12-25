import type { ContentData } from "./content.ts"

export class Cell {
  readonly id: number
  prompt?: string
  attachments?: ContentData[]
  processing?: boolean
  response?: ContentData[]
  error?: string

  constructor(id: number) {
    this.id = id
  }
}
