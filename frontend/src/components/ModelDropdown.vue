<script setup lang="ts">
import { getKeyId, keys, type ModelEntry, TYPE_LABELS } from "@/keys.ts"
import type { ModelChoice } from "@/models.ts"

const props = withDefaults(
  defineProps<{
    label?: string
    kind?: string
  }>(),
  {
    label: "Key",
    kind: "text"
  },
)

const activeModel = defineModel<ModelChoice>({default: () => ({id: 0, name: ""})})

const displayKey = (index: number, fallback: string | undefined = undefined) => {
  const key = keys.value[index]
  if (key == null) return fallback
  const type = TYPE_LABELS[key.type]
  return key.label ? type + ": " + key.label : type
}

const displayModel = (model: ModelEntry) => {
  return model.name
}

const isActiveModel = (index: number, model: ModelEntry): boolean => {
  return activeModel.value.id === getKeyId(index) && activeModel.value.name == model.name
}
const selectModel = (index: number, model: ModelEntry): void => {
  activeModel.value = {id: getKeyId(index), name: model.name}
}
</script>

<template>
  <a class="nav-link py-1 dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
    {{ props.label }}
  </a>
  <ul class="dropdown-menu dropdown-menu-end">
    <template v-for="(key, index) in keys">
      <li class="dropdown-header">
        {{ displayKey(index) }}
      </li>
      <li v-for="model in key.activeModels">
        <button
          class="dropdown-item ps-4"
          :class="{ 'bg-primary-subtle': isActiveModel(index, model), 'text-primary-emphasis': isActiveModel(index, model) }"
          :aria-selected="isActiveModel(index, model)"
          type="button"
          @click="selectModel(index, model)"
        >
          {{ displayModel(model) }}
        </button>
      </li>
    </template>
  </ul>
</template>
