<script setup lang="ts">
import type { TextData } from "@/content.ts"

defineProps<{
  data: TextData
}>()
</script>

<template>
  <div class="mb-3">
    {{ data.data }}
  </div>
</template>
