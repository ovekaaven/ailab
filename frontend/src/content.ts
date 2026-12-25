export const ContentType = {
  Text: "TEXT",
  Markdown: "MD",
} as const

export type ContentType = (typeof ContentType)[keyof typeof ContentType]

export interface ContentData {
  type: ContentType
  streaming?: boolean
}

export class TextData implements ContentData {
  readonly type = ContentType.Text
  data: string
  streaming?: boolean

  constructor(data: string) {
    this.data = data
  }
}

export class MarkdownData implements ContentData {
  readonly type = ContentType.Markdown
  data: string
  streaming?: boolean

  constructor(data: string) {
    this.data = data
  }
}
