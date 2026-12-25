import { ref } from "vue"

const STORAGE_KEY = "ai-lab.models"

export const MODEL_ROLES = ["lm"] as const

export type ModelRole = (typeof MODEL_ROLES)[number]

export const ROLE_LABELS: Record<ModelRole, string> = {
  "lm": "LM",
}

export interface ModelChoice {
  id: number
  name: string
}

const isModelRole = (value: unknown): value is ModelRole =>
  typeof value === "string" && (MODEL_ROLES as readonly string[]).includes(value)

const parseRole = (key: unknown): ModelRole | null => {
  return isModelRole(key) ? key as ModelRole : null
}

const parseChoice = (item: unknown): ModelChoice | null => {
  if (typeof item === "object" && item !== null) {
    const {id, name} = item as Record<string, unknown>
    if (typeof id === "number" && typeof name === "string") {
      return {id, name}
    }
  }
  return null
}

const loadChoices = (): Partial<Record<ModelRole, ModelChoice>> => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}")
    return Object.fromEntries(
      typeof parsed === "object" && parsed !== null ?
        Object.entries(parsed)
          .map(([r, e]) => [parseRole(r), parseChoice(e)])
          .filter(([r, e]) => r !== null && e !== null) :
        []
    ) as Partial<Record<ModelRole, ModelChoice>>
  } catch {
    return {} as Partial<Record<ModelRole, ModelChoice>>
  }
}

export const models = ref<Partial<Record<ModelRole, ModelChoice>>>(loadChoices())

const saveChoices = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(models.value))
}

export const setModelChoice = (role: ModelRole, choice: ModelChoice) => {
  models.value[role] = choice
  saveChoices()
}

export const getModelChoice = (role: ModelRole): ModelChoice => {
  return models.value[role] ?? {id: 0, name: ""}
}
