export const ContentType = {
  Text: "TEXT"
} as const

export type ContentType = (typeof ContentType)[keyof typeof ContentType]

export interface ContentData {
  type: ContentType
}

export class TextData implements ContentData {
  readonly type = ContentType.Text
  data: string

  constructor(data: string) {
    this.data = data
  }
}
