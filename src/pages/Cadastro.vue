<template>
  <v-container>
    <EquipamentoForm
      :key="formKey"
      title="Cadastrar novo equipamento"
      submit-label="Cadastrar"
      :show-status="false"
      @submit="salvarEquipamento"
      @cancel="resetarFormulario"
    />

    <v-row class="mt-6" dense>
      <v-col cols="12" md="6">
        <v-card class="pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <h3 class="text-h6">Resumo</h3>
              <p class="mb-0">Total: {{ equipamentos.length }}</p>
              <p class="mb-0">Disponiveis: {{ totalDisponiveis }}</p>
              <p class="mb-0">Reservados: {{ totalReservados }}</p>
            </div>
            <v-icon size="48" color="primary">mdi-clipboard-list</v-icon>
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-alert type="info" variant="tonal">
          Depois de cadastrados, os equipamentos podem ser reservados na pagina principal ou gerenciados na aba "Gerenciar".
        </v-alert>
      </v-col>
    </v-row>

    <v-snackbar v-model="snackbar.aberta" :color="snackbar.cor" timeout="2500">
      {{ snackbar.mensagem }}
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import EquipamentoForm from '@/components/EquipamentoForm.vue'
import type { Equipamento } from '@/types'
import { useEquipamentos } from '@/composables/useEquipamentos'

const { equipamentos, createEquipamento } = useEquipamentos()

const formKey = ref(0)

const snackbar = reactive({
  aberta: false,
  cor: 'success',
  mensagem: '',
})

const totalDisponiveis = computed(() => equipamentos.value.filter(item => item.status === 'disponivel').length)
const totalReservados = computed(() => equipamentos.value.filter(item => item.status === 'reservado').length)

const salvarEquipamento = (payload: Omit<Equipamento, 'id'> & { id?: string }) => {
  createEquipamento(payload)
  formKey.value += 1
  mostrarSnack('Equipamento cadastrado com sucesso')
}

const resetarFormulario = () => {
  formKey.value += 1
}

const mostrarSnack = (mensagem: string, cor: string = 'success') => {
  snackbar.mensagem = mensagem
  snackbar.cor = cor
  snackbar.aberta = true
}
</script>

<style scoped>
.mt-6 {
  margin-top: 1.5rem;
}
.pa-4 {
  padding: 1rem;
}
.mb-0 {
  margin-bottom: 0;
}
</style>

