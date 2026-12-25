<script setup lang="ts">
import MarkdownRender from "markstream-vue"
import "markstream-vue/index.css"
import type { MarkdownData } from "@/content.ts"

defineProps<{
  data: MarkdownData
}>()
</script>

<template>
  <MarkdownRender
    mode="chat"
    :content="data.data"
    :final="!data.streaming"
  />
</template>
