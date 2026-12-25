<script setup lang="ts">
import { Cell } from "@/cell.ts"

const emit = defineEmits(["send"])
const model = defineModel<Cell>({required: true})

const onInput = (event: InputEvent) => {
  model.value.prompt = (event.target as HTMLTextAreaElement).value
}
const onEnter = (event: KeyboardEvent) => {
  if (event.isComposing) return
  emit("send")
}
</script>

<template>
  <div class="mb-3">
    <textarea
      class="form-control"
      :value="model.prompt"
      @input="onInput"
      @keydown.enter.exact.prevent="onEnter"
    />
  </div>
</template>
