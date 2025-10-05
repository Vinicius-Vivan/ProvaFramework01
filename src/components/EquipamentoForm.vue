<template>
  <v-card max-width="725" class="mx-auto my-5">
    <v-card-title class="text-center">{{ title }}</v-card-title>
    <v-card-text>
      <v-form @submit.prevent="submitForm">
        <v-text-field
          v-model="form.nome"
          prepend-inner-icon="mdi-laptop"
          variant="underlined"
          label="Nome do equipamento"
          class="mb-4"
        />
        <v-text-field
          v-model="form.categoria"
          prepend-inner-icon="mdi-tag"
          variant="underlined"
          label="Categoria"
          class="mb-4"
        />
        <v-text-field
          v-model="form.patrimonio"
          prepend-inner-icon="mdi-barcode"
          variant="underlined"
          label="Número de patrimônio"
          class="mb-4"
        />
        <v-select
          v-if="showStatus"
          v-model="form.status"
          :items="statusOptions"
          label="Status"
          prepend-inner-icon="mdi-information"
          variant="underlined"
          class="mb-4"
        />
        <v-expand-transition>
          <div v-if="form.status === 'reservado'" class="mt-4">
            <v-text-field
              v-model="form.reservadoPor"
              prepend-inner-icon="mdi-account"
              variant="underlined"
              label="Reservado por"
              class="mb-4"
            />
            <v-text-field
              v-model="form.reservadoAte"
              prepend-inner-icon="mdi-calendar-clock"
              variant="underlined"
              type="datetime-local"
              label="Reservado até"
              class="mb-4"
            />
          </div>
        </v-expand-transition>
        <v-textarea
          v-model="form.observacoes"
          prepend-inner-icon="mdi-note-text"
          variant="underlined"
          label="Observações"
          rows="3"
          class="mb-4"
        />
      </v-form>
    </v-card-text>
    <v-card-actions class="justify-center">
      <v-btn color="error" class="cancel-button" @click="cancelar">Cancelar</v-btn>
      <v-spacer></v-spacer>
      <v-btn color="primary" class="save-button" :disabled="!isValid" @click="submitForm">{{ submitLabel }}</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { PropType } from 'vue'
import type { Equipamento, EquipStatus } from '@/types'

const props = defineProps({
  initialValue: {
    type: Object as PropType<Partial<Equipamento>>,
    default: () => ({}),
  },
  submitLabel: {
    type: String,
    default: 'Salvar',
  },
  title: {
    type: String,
    default: 'Cadastro de Equipamentos',
  },
  showStatus: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits<{
  (event: 'submit', payload: Omit<Equipamento, 'id'> & { id?: string }): void
  (event: 'cancel'): void
}>()

const form = reactive({
  nome: '',
  categoria: '',
  patrimonio: '',
  status: 'disponivel' as EquipStatus,
  reservadoPor: '',
  reservadoAte: '',
  observacoes: '',
})

const MIN_LENGTH = 2

const statusOptions: { title: string; value: EquipStatus }[] = [
  { title: 'Disponível', value: 'disponivel' },
  { title: 'Reservado', value: 'reservado' },
]

watch(
  () => props.initialValue,
  value => {
    form.nome = value?.nome ?? ''
    form.categoria = value?.categoria ?? ''
    form.patrimonio = value?.patrimonio ?? ''
    form.status = value?.status ?? 'disponivel'
    form.reservadoPor = value?.reservadoPor ?? ''
    form.reservadoAte = value?.reservadoAte ?? ''
    form.observacoes = value?.observacoes ?? ''
  },
  { immediate: true },
)

watch(
  () => form.status,
  status => {
    if (status === 'disponivel') {
      form.reservadoPor = ''
      form.reservadoAte = ''
    }
  },
)

const isValid = computed(() => {
  const nomeOk = form.nome.trim().length >= MIN_LENGTH
  const categoriaOk = form.categoria.trim().length >= MIN_LENGTH

  if (form.status === 'reservado') {
    return nomeOk && categoriaOk && form.reservadoPor.trim().length >= MIN_LENGTH && Boolean(form.reservadoAte)
  }

  return nomeOk && categoriaOk
})

const normalize = (value: string) => {
  const trimmed = value.trim()
  return trimmed.length ? trimmed : undefined
}

const submitForm = () => {
  if (!isValid.value) return

  emit('submit', {
    nome: normalize(form.nome) ?? '',
    categoria: normalize(form.categoria) ?? '',
    patrimonio: normalize(form.patrimonio),
    status: form.status,
    reservadoPor: form.status === 'reservado' ? normalize(form.reservadoPor) : undefined,
    reservadoAte: form.status === 'reservado' ? form.reservadoAte : undefined,
    observacoes: normalize(form.observacoes),
    id: props.initialValue?.id,
  })
}

const cancelar = () => emit('cancel')
</script>

<style scoped>
.text-center {
  text-align: center;
}
.justify-center {
  justify-content: center;
}
.mx-auto {
  margin-left: auto;
  margin-right: auto;
}
.my-5 {
  margin-top: 2rem;
  margin-bottom: 2rem;
}
.mb-4 {
  margin-bottom: 1rem;
}
</style>
