<template>
  <v-container>
    <v-card class="mb-6">
      <v-card-title>Sobre o sistema</v-card-title>
      <v-card-text>
        <p>
          Esta aplicacao foi desenvolvida para o controle de reservas de equipamentos em laboratorios ou estudios.
          Ela demonstra navegacao com rotas, componentes reutilizaveis e persistencia usando localStorage.
        </p>
      </v-card-text>
    </v-card>

    <v-row dense>
      <v-col cols="12" md="4">
        <v-card class="pa-4" variant="tonal">
          <h3 class="text-h6">Metricas gerais</h3>
          <p class="mb-1">Equipamentos cadastrados: <strong>{{ equipamentos.length }}</strong></p>
          <p class="mb-1">Disponiveis agora: <strong>{{ totalDisponiveis }}</strong></p>
          <p class="mb-1">Reservados agora: <strong>{{ totalReservados }}</strong></p>
          <p class="mb-0">Ultima leitura: {{ ultimaAtualizacao }}</p>
        </v-card>
      </v-col>
      <v-col cols="12" md="8">
        <v-card class="pa-4">
          <h3 class="text-h6 mb-2">Distribuicao por categoria</h3>
          <v-row v-if="categoriasAgrupadas.length" dense>
            <v-col
              v-for="categoria in categoriasAgrupadas"
              :key="categoria.nome"
              cols="12"
              sm="6"
            >
              <v-sheet rounded class="pa-3 categoria-sheet">
                <div class="d-flex align-center justify-space-between">
                  <div>
                    <p class="mb-1"><strong>{{ categoria.nome }}</strong></p>
                    <p class="mb-0">Total: {{ categoria.total }}</p>
                  </div>
                  <div class="text-right">
                    <v-chip size="small" color="success" class="mb-1">Livres {{ categoria.disponiveis }}</v-chip>
                    <v-chip size="small" color="warning">Reservados {{ categoria.reservados }}</v-chip>
                  </div>
                </div>
              </v-sheet>
            </v-col>
          </v-row>
          <div v-else class="text-center text-muted py-6">
            Cadastre equipamentos para ver as estatisticas por categoria.
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="mt-6">
      <v-card-title>Autor</v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="12" md="6">
            <v-list density="compact">
              <v-list-item v-for="integrante in integrantes" :key="integrante.nome">
                <v-list-item-title>{{ integrante.nome }}</v-list-item-title>
              <v-list-item-subtitle>Instituicao: UNEMAT</v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </v-col>
          <v-col cols="12" md="6">
            <h4 class="text-subtitle-1">Informacoes tecnicas</h4>
            <v-list density="compact">
              <v-list-item>
                <v-list-item-title>Versao do sistema</v-list-item-title>
                <v-list-item-subtitle>{{ versao }}</v-list-item-subtitle>
              </v-list-item>
              <v-list-item>
                <v-list-item-title>Persistencia</v-list-item-title>
                <v-list-item-subtitle>localStorage do navegador</v-list-item-subtitle>
              </v-list-item>
              <v-list-item>
                <v-list-item-title>UI</v-list-item-title>
                <v-list-item-subtitle>Vue 3 + Vuetify 3</v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useEquipamentos } from '@/composables/useEquipamentos'

const { equipamentos } = useEquipamentos()

const integrantes = ref([
  { nome: 'Vinicius Vivan de Lima' },
])

const versao = '1.0.0'

const totalDisponiveis = computed(() => equipamentos.value.filter(item => item.status === 'disponivel').length)
const totalReservados = computed(() => equipamentos.value.filter(item => item.status === 'reservado').length)

const categoriasAgrupadas = computed(() => {
  const mapa = new Map<string, { total: number; disponiveis: number; reservados: number }>()
  equipamentos.value.forEach(item => {
    const chave = item.categoria || 'Sem categoria'
    if (!mapa.has(chave)) {
      mapa.set(chave, { total: 0, disponiveis: 0, reservados: 0 })
    }
    const registro = mapa.get(chave)!
    registro.total += 1
    if (item.status === 'disponivel') registro.disponiveis += 1
    else registro.reservados += 1
  })

  return Array.from(mapa.entries()).map(([nome, valores]) => ({ nome, ...valores }))
})

const ultimaAtualizacao = computed(() => new Date().toLocaleString())
</script>

<style scoped>
.mb-1 {
  margin-bottom: 0.25rem;
}
.mb-2 {
  margin-bottom: 0.5rem;
}
.mb-6 {
  margin-bottom: 1.5rem;
}
.mb-0 {
  margin-bottom: 0;
}
.mt-6 {
  margin-top: 1.5rem;
}
.pa-4 {
  padding: 1rem;
}
.py-6 {
  padding-top: 1.5rem;
  padding-bottom: 1.5rem;
}
.categoria-sheet {
  background-color: rgba(255, 255, 255, 0.05);
}
.text-muted {
  color: rgba(255, 255, 255, 0.6);
}
</style>


