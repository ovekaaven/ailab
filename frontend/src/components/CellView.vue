<script setup lang="ts">
import { type Component, computed } from "vue"
import { Cell } from "@/cell.ts"
import { ContentType } from "@/content"
import Prompt from "./Prompt.vue"
import TextResponse from "./TextResponse.vue"
import MarkdownResponse from "./MarkdownResponse.vue"

defineEmits(["send"])

const model = defineModel<Cell>({required: true})

const componentMap: Record<ContentType, Component> = {
  "TEXT": TextResponse,
  "MD": MarkdownResponse,
}

const showPending = computed(() => {
  if (!model.value.processing) return false
  return model.value.response === undefined || model.value.response.length === 0
})

const showError = computed(() => model.value.error !== undefined)
</script>

<template>
  <Prompt v-model="model" @send="$emit('send')"/>
  <div v-for="data in model.response">
    <component :is="componentMap[data.type]" :data="data"/>
  </div>
  <div v-if="showPending">
    Waiting for response...
  </div>
  <div v-if="showError">
    Error: {{ model.error }}
  </div>
</template>
