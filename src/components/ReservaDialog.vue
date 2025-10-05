<template>
  <v-dialog v-model="dialog" max-width="480">
    <v-card>
      <v-card-title class="text-h6">Reservar equipamento</v-card-title>
      <v-card-text>
        <div v-if="equipamentoAtual">
          <p class="mb-2">{{ equipamentoAtual.nome }}</p>
          <v-form @submit.prevent="confirmar">
            <v-text-field
              v-model="form.reservadoPor"
              label="Responsavel"
              prepend-inner-icon="mdi-account"
              variant="underlined"
              required
            />
            <v-text-field
              v-model="form.reservadoAte"
              label="Reservar ate"
              type="datetime-local"
              prepend-inner-icon="mdi-calendar-clock"
              variant="underlined"
              required
            />
            <v-textarea
              v-model="form.observacoes"
              label="Observacoes"
              prepend-inner-icon="mdi-note-text"
              variant="underlined"
              rows="3"
            />
          </v-form>
        </div>
        <div v-else class="text-center py-6">
          <v-progress-circular indeterminate color="primary" />
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="fechar">Cancelar</v-btn>
        <v-btn color="primary" :disabled="!isValid" @click="confirmar">Confirmar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Equipamento } from '@/types'

const emit = defineEmits<{
  (event: 'confirm', payload: { id: string; reservadoPor: string; reservadoAte: string; observacoes?: string }): void
}>()

const dialog = ref(false)
const equipamentoAtual = ref<Equipamento | null>(null)

const form = reactive({
  reservadoPor: '',
  reservadoAte: '',
  observacoes: '',
})

const isValid = computed(() => form.reservadoPor.trim().length >= 3 && Boolean(form.reservadoAte))

const abrir = (equip: Equipamento) => {
  equipamentoAtual.value = equip
  form.reservadoPor = equip.reservadoPor ?? ''
  form.reservadoAte = equip.reservadoAte ?? ''
  form.observacoes = equip.observacoes ?? ''
  dialog.value = true
}

const fechar = () => {
  dialog.value = false
  setTimeout(() => {
    equipamentoAtual.value = null
    form.reservadoPor = ''
    form.reservadoAte = ''
    form.observacoes = ''
  }, 200)
}

const confirmar = () => {
  if (!equipamentoAtual.value || !isValid.value) return
  emit('confirm', {
    id: equipamentoAtual.value.id,
    reservadoPor: form.reservadoPor.trim(),
    reservadoAte: form.reservadoAte,
    observacoes: form.observacoes.trim() || undefined,
  })
  fechar()
}

defineExpose({ open: abrir, close: fechar })
</script>

<style scoped>
.mb-2 {
  margin-bottom: 0.75rem;
}
.py-6 {
  padding-top: 1.5rem;
  padding-bottom: 1.5rem;
}
</style>
