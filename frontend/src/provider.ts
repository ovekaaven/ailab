import { getKeyById, type KeyEntry, type KeyType } from "@/keys.ts"
import { getModelChoice, type ModelChoice, type ModelRole, setModelChoice } from "@/models.ts"
import GeminiProvider from "@/providers/Gemini.ts"
import type { Cell } from "@/cell.ts"

export interface ModelInfo {
  name: string
  displayName?: string
  description?: string
}

export interface ModelOptions {
  model: string
}

export interface Provider {
  canListAvailableModels(): boolean

  listAvailableModels(): Promise<ModelInfo[]>

  sendRequest(cells: Cell[], options: ModelOptions): Promise<void>
}

class NullProvider implements Provider {
  constructor(key: string) {
  }

  canListAvailableModels(): boolean {
    return false
  }

  listAvailableModels(): Promise<ModelInfo[]> {
    return Promise.reject()
  }

  sendRequest(cells: Cell[], options: ModelOptions): Promise<void> {
    return Promise.reject()
  }
}

export type ProviderConstructor = new (key: string) => Provider

export const TYPE_PROVIDER: Record<KeyType, ProviderConstructor> = {
  "gemini": GeminiProvider,
  "huggingface": NullProvider,
}

export const providers: Partial<Record<ModelRole, Provider | undefined>> = {}

export const setProvider = (role: ModelRole, provider: Provider | undefined) => {
  providers[role] = provider
}

export const getProvider = (role: ModelRole): Provider | undefined => {
  return providers[role]
}

export const providerFromKey = (key: KeyEntry): Provider => {
  return new TYPE_PROVIDER[key.type](key.key)
}

export const createProvider = (choice: ModelChoice): Provider | undefined => {
  const key = getKeyById(choice.id)
  if (key === undefined) return undefined
  return new TYPE_PROVIDER[key.type](key.key)
}

export const setProviderChoice = (role: ModelRole, choice: ModelChoice) => {
  setProvider(role, createProvider(choice))
  setModelChoice(role, choice) // last, in case createProvider fails
}

export const getProviderAndModel = (role: ModelRole): [Provider | undefined, string] => {
  const choice = getModelChoice(role)
  return [providers[role], choice.name]
}
