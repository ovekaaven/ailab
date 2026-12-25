<script setup lang="ts">
import { computed, ref } from "vue"
import type { KeyType } from "../keys"
import { addKey, deleteKey, KEY_TYPES, keys, saveKey, TYPE_LABELS } from "../keys"
import { type ModelInfo, providerFromKey } from "@/provider.ts"

const activeKey = ref<number>(-1)
const showModelList = ref<boolean>(false)
const availableModels = ref<ModelInfo[] | undefined>(undefined)
const selectedModels = ref<string[] | undefined>(undefined)

const newType = ref<KeyType>("gemini")
const newKey = ref("")
const newDescription = ref("")

const submitKey = () => {
  const key = newKey.value.trim()
  if (!key) return
  const label = newDescription.value.trim()
  const index = addKey(newType.value, key, label || undefined)
  newKey.value = ""
  newDescription.value = ""
  selectKey(index)
}

const hasActiveKey = computed((): boolean => activeKey.value !== -1)
const isActiveKey = (index: number): boolean => activeKey.value === index
const selectKey = (index: number) => {
  showModelList.value = false
  availableModels.value = undefined
  selectedModels.value = undefined
  if (isActiveKey(index)) {
    activeKey.value = -1
    return
  }
  activeKey.value = index
  const key = keys.value[index]
  if (key == null) return
  selectedModels.value = key.activeModels?.map((model) => model.name) ?? []
  const provider = providerFromKey(key)
  if (provider.canListAvailableModels()) {
    showModelList.value = true
    provider.listAvailableModels()
      .then((models) => {
        availableModels.value = models
      })
      .catch((error) => {
        // TODO: maybe show error in UI
        console.log("Can't load models:", error)
        availableModels.value = []
      })
  }
}
const deselectKey = () => {
  selectKey(-1)
}
const deleteActiveKey = () => {
  deleteKey(activeKey.value)
  activeKey.value = -1
  showModelList.value = false
  availableModels.value = undefined
  selectedModels.value = undefined
}
const modelSelectionUpdate = () => {
  const index = activeKey.value
  if (index === -1) return
  const key = keys.value[index]
  if (key == null) return
  const selected = selectedModels.value
  if (selected !== undefined && selected.length !== 0) {
    key.activeModels = selected.map((name) => {
      return {name}
    })
  } else {
    key.activeModels = undefined
  }
  saveKey(index)
}
</script>

<template>
  <div
    id="key-manager"
    class="modal fade"
    tabindex="-1"
    aria-labelledby="key-manager-name"
    aria-hidden="true"
  >
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h1 class="modal-title fs-5" id="key-manager-name">Manage Models</h1>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"/>
        </div>
        <form @submit.prevent="submitKey">
          <div class="modal-body">
            <p v-if="keys.length === 0" class="text-body-secondary">No keys yet.</p>
            <div v-if="keys.length !== 0" class="list-group">
              <button
                v-for="(entry, index) in keys"
                :key="entry.id"
                class="list-group-item d-flex justify-content-between align-items-center gap-2"
                :class="{ active: isActiveKey(index) }"
                :aria-current="isActiveKey(index)"
                type="button"
                @click="selectKey(index)"
              >
                <div class="me-auto">
                  <div class="fw-semibold">{{ TYPE_LABELS[entry.type] }}</div>
                  <div v-if="entry.label" class="small text-body-secondary">{{ entry.label }}</div>
                </div>
              </button>
            </div>
            <hr class="border-top opacity-100 mb-1">
            <fieldset v-if="!hasActiveKey" class="border rounded-3 p-3 pt-0 bg-light">
              <legend class="float-none w-auto px-2 fs-5">
                Add Key
              </legend>
              <select v-model="newType" class="form-select mb-2" aria-label="Type">
                <option v-for="type in KEY_TYPES" :key="type" :value="type">
                  {{ TYPE_LABELS[type] }}
                </option>
              </select>
              <input
                v-model="newKey"
                type="text"
                class="form-control"
                placeholder="Key"
                aria-label="Key"
              >
              <input
                v-model="newDescription"
                type="text"
                class="form-control mt-2"
                placeholder="Label (optional)"
                aria-label="Label (optional)"
              >
            </fieldset>
            <ul
              v-if="showModelList"
              class="list-group mt-3 overflow-auto"
              style="max-height: 60dvh;"
            >
              <li
                v-for="(entry, index) in availableModels"
                :key="entry.name"
                class="list-group-item list-group-item-action d-flex align-items-center"
              >
                <input
                  v-model="selectedModels"
                  :value="entry.name"
                  :id="`checkbox-${entry.name}`"
                  class="form-check-input me-3 mt-0 flex-shrink-0"
                  type="checkbox"
                  @change="modelSelectionUpdate"
                >
                <label
                  :for="`checkbox-${entry.name}`"
                  class="form-check-label stretched-link text-start w-100"
                  style="cursor: pointer;"
                >
                  <div class="fw-semibold">{{ entry.displayName }}</div>
                  <div>{{ entry.name }}</div>
                  <div v-if="entry.description" class="small text-body-secondary">{{ entry.description }}</div>
                </label>
              </li>
            </ul>
          </div>
          <div class="modal-footer">
            <button
              v-if="hasActiveKey"
              type="button"
              class="btn btn-outline-danger"
              @click="deleteActiveKey"
            >
              Delete
            </button>
            <button
              v-if="hasActiveKey"
              type="button"
              class="btn btn-secondary"
              @click="deselectKey"
            >
              Back
            </button>
            <button
              v-else
              type="submit"
              class="btn btn-primary"
            >
              Add
            </button>
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
