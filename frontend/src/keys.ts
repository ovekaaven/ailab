import { computed, ref } from "vue"

const STORAGE_KEY = "ai-lab.keys"

export const KEY_TYPES = ["gemini", "huggingface"] as const

export type KeyType = (typeof KEY_TYPES)[number]

export const TYPE_LABELS: Record<KeyType, string> = {
  "gemini": "Google Gemini",
  "huggingface": "Hugging Face",
}

export const TYPE_SHORT_LABELS: Record<KeyType, string> = {
  "gemini": "Gemini",
  "huggingface": "HuggingFace"
}

export interface ModelEntry {
  name: string
}

export interface KeyEntry {
  id: number
  type: KeyType
  key: string
  label?: string
  activeModels?: ModelEntry[]
}

const isKeyType = (value: unknown): value is KeyType =>
  typeof value === "string" && (KEY_TYPES as readonly string[]).includes(value)

const parseModel = (item: unknown): ModelEntry | null => {
  if (typeof item === "object" && item !== null) {
    const {name} = item as Record<string, unknown>
    if (typeof name === "string") {
      const entry: ModelEntry = {name}
      return entry
    }
  }
  return null
}

const parseKey = (item: unknown): KeyEntry | null => {
  if (typeof item === "object" && item !== null) {
    const {type, key, label, activeModels} = item as Record<string, unknown>
    if (typeof key === "string" && isKeyType(type)) {
      const entry: KeyEntry = {id: 0, type, key}
      if (typeof label === "string" && label !== "") {
        entry.label = label
      }
      if (Array.isArray(activeModels)) {
        entry.activeModels = activeModels.map(parseModel)
          .filter((e): e is ModelEntry => e !== null)
      }
      return entry
    }
  }
  return null
}

const loadKeys = (): KeyEntry[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
    const entries = Array.isArray(parsed) ? parsed.map(parseKey)
      .filter((e): e is KeyEntry => e !== null) : []
    entries.forEach((entry, index) => {
      entry.id = index + 1
    })
    return entries
  } catch {
    return []
  }
}

// Module-level store shared across the whole app: ModelManager writes it, and
// any other component can read the keys (e.g. getKey('gemini') before a call).
export const keys = ref<KeyEntry[]>(loadKeys())

const saveKeys = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(keys.value))
}

const nextFreeId = (): number => {
  const entries = keys.value
  entries.forEach((entry, index) => {
    if (entry.id > index + 1) return index + 1
  })
  return entries.length + 1
}

export const hasKeys = computed(() => keys.value.length !== 0)

export const findKeyById = (id: number): number => {
  return keys.value.findIndex((e) => e.id == id)
}

export const getKeyById = (id: number): KeyEntry | undefined => {
  const index = findKeyById(id)
  if (index === -1) return undefined
  return keys.value[index]
}

export const addKey = (type: KeyType, key: string, label?: string) => {
  const id = nextFreeId()
  const length = keys.value.push(label ? {id, type, key, label} : {id, type, key})
  saveKeys()
  return length - 1
}

export const deleteKey = (index: number) => {
  keys.value.splice(index, 1)
  saveKeys()
}

export const saveKey = (index: number) => {
  saveKeys()
}

export const getKeyId = (index: number) => {
  return keys.value[index]?.id ?? 0
}
