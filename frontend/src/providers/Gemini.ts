import type { ModelInfo, ModelOptions, Provider } from "@/provider.ts"
import type { Cell } from "@/cell.ts"
import { GoogleGenAI, type Interactions, type Stream } from "@google/genai"
import { type ContentData, ContentType, MarkdownData, TextData } from "@/content.ts"

const EXCLUDED_KEYWORDS = [
  "deep-research", // Interactions API only
  "antigravity",   // Interactions API only
  "embedding",     // Vector embeddings
  "lyria",         // Music generation
  "omni",          // Video generation
]

export default class GeminiProvider implements Provider {
  ai: GoogleGenAI

  constructor(key: string) {
    this.ai = new GoogleGenAI({apiKey: key})
   }

  canListAvailableModels(): boolean {
    return true
  }

  async listAvailableModels(): Promise<ModelInfo[]> {
    const response = await this.ai.models.list()

    let models: ModelInfo[] = []
    for await (const model of response) {
      const name = model.name
      const supportedActions = model.supportedActions
      if (name !== undefined &&
        !EXCLUDED_KEYWORDS.some((kw) => name.includes(kw)) &&
        supportedActions !== undefined &&
        supportedActions.includes("generateContent")) {
        models.push({
          name: name.replace(/^models\//, ""),
          displayName: model.displayName,
          description: model.description != model.displayName ? model.description : undefined,
        })
      }
    }
    return models
  }

  sendRequest(cells: Cell[], options: ModelOptions): Promise<void> {
    console.log("GEMINI: sendRequest", options)
    const current = cells.at(-1)
    if (current === undefined || current.processing) return Promise.reject()

    current.response = undefined
    current.error = undefined

    // The new Interactions API allows history to be handled in two ways:
    // - send the full history every request, the old-fashioned way.
    // - or set "previous_interaction_id", assuming it hasn't expired.
    //   If it has expired, fall back to the first method.
    // Since we need the fallback anyway, let's implement that first.

    const history = this.reconstructHistory(cells)
    console.log("GEMINI: history", history)
    current.processing = true
    return this.ai.interactions.create({
      model: options.model,
      input: history,
      stream: true,
      store: false, // don't need interaction_id yet
    }).then((stream) => {
      console.log("GEMINI: processing stream")
      return this.processStream(current, stream)
    }).catch((reason) => {
      console.log("Gemini request failed:", reason)
      if (current.error === undefined) {
        current.error = reason.toString()
      }
      current.processing = undefined
      throw reason
    })
  }

  reconstructHistory(cells: Cell[]): Interactions.Step[] {
    const history: Interactions.Step[] = []
    for (const cell of cells) {
      if (cell.prompt !== undefined) {
        history.push({type: "user_input", content: [{type: "text", text: cell.prompt}]})
      }
      if (cell.response !== undefined) {
        for (const data of cell.response) {
          switch (data.type) {
            case ContentType.Text:
              const text = data as TextData
              history.push({type: "model_output", content: [{type: "text", text: text.data}]})
              break
            case ContentType.Markdown:
              const markdown = data as MarkdownData
              history.push({type: "model_output", content: [{type: "text", text: markdown.data}]})
              break
          }
        }
      }
    }
    return history
  }

  async processStream(cell: Cell, stream: Stream<Interactions.InteractionSSEEvent>): Promise<void> {
    const steps = new Map<number, ContentData>()
    cell.response = []
    for await (const event of stream) {
      console.log("GEMINI: event", event)
      switch (event.event_type) {
        case "step.start":
          let starting: ContentData | undefined
          switch (event.step.type) {
            case "model_output":
              // Gemini generally outputs Markdown
              starting = new MarkdownData("")
              starting.streaming = true
              break
          }
          if (starting === undefined) break
          // In order to benefit from Gemini's caching system,
          // steps must be sorted by event.index. But we also
          // want to insert as soon as possible, in order to
          // be able to update the display incrementally.
          // Thus, we have to do some extra work here.
          let index = 0
          for (const key of steps.keys()) {
            if (key < event.index) index++
          }
          cell.response.splice(index, 0, starting)
          // Read back from array so we get the Vue proxy
          steps.set(event.index, cell.response[index]!)
          break
        case "step.delta":
          const current = steps.get(event.index)
          if (current === undefined) break
          switch (event.delta.type) {
            case "text":
              switch (current.type) {
                case ContentType.Text:
                  const text = current as TextData
                  text.data += event.delta.text
                  break
                case ContentType.Markdown:
                  const markdown = current as TextData
                  markdown.data += event.delta.text
                  break
              }
              break
          }
          break
        case "step.stop":
          const done = steps.get(event.index)
          if (done === undefined) break
          done.streaming = undefined
          break
        case "error":
          console.log("Gemini request failed:", event.error)
          cell.error = event.error?.message ?? event.error?.code ?? "Request failed"
          steps.forEach((step) => step.streaming = undefined)
          cell.processing = undefined
          throw Error(cell.error)
      }
    }
    console.log("GEMINI: processing complete, result:", cell)
    steps.forEach((step) => step.streaming = undefined)
    cell.processing = undefined
  }
}
