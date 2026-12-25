<script setup lang="ts">
import { ref } from "vue"
import { Cell } from "./cell.ts"
import CellView from "./components/CellView.vue"
import ModelDropdown from "./components/ModelDropdown.vue"
import ModelManager from "./components/ModelManager.vue"
import { hasKeys } from "./keys.ts"
import { getModelChoice, type ModelChoice } from "./models.ts"
import { getProviderAndModel, setProviderChoice } from "@/provider.ts"

const baseLM = ref<ModelChoice>(getModelChoice("lm"))
const cells = ref<Cell[]>([new Cell(0)])

const changeLM = (choice: ModelChoice) => setProviderChoice("lm", choice)

changeLM(baseLM.value)

const addNewCell = () => {
  const lastId = cells.value.at(-1)?.id ?? 0
  cells.value.push(new Cell(lastId + 1))
}

const sendPrompt = (index: number) => {
  const [provider, model] = getProviderAndModel("lm")
  console.log("sendPrompt:", provider, model)
  if (provider === undefined) return
  const endIndex = index + 1
  if (endIndex < cells.value.length) {
    // If we're not at the end, ignore history after this cell,
    // and do not create new cells.
    provider.sendRequest(
      cells.value.slice(0, endIndex),
      {model: model})
  } else {
    // If we're at the end, create new cells on success.
    provider.sendRequest(
      cells.value,
      {model: model})
      .then(addNewCell)
  }
}
</script>

<template>
  <nav class="navbar navbar-expand-md bg-body-tertiary py-1">
    <div class="container-fluid">
      <span class="navbar-brand py-1">AI Lab</span>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"
              aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav ms-auto mb-2 mb-md-0">
          <li v-if="hasKeys" class="nav-item dropdown">
            <ModelDropdown v-model="baseLM" label="LM" @update:model-value="changeLM"/>
          </li>
          <li class="nav-item dropdown">
            <a class="nav-link py-1 dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown"
               aria-expanded="false">
              Settings
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
              <li>
                <button class="dropdown-item" type="button" data-bs-toggle="modal" data-bs-target="#key-manager">
                  Manage Models
                </button>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </nav>

  <ModelManager/>

  <main class="container py-4">
    <CellView
      v-for="(cell, index) in cells"
      :key="cell.id"
      v-model="cells[index]!"
      @send="sendPrompt(index)"
    />
  </main>
</template>
