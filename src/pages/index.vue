<template>
  <v-container>
    <v-row class="mb-4" align="center" justify="space-between">
      <v-col cols="12" md="4">
        <v-text-field
          v-model="busca"
          label="Buscar equipamento"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          hide-details
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-select
          v-model="statusFiltro"
          :items="statusOptions"
          label="Status"
          prepend-inner-icon="mdi-tune"
          variant="outlined"
          hide-details
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-select
          v-model="categoriaFiltro"
          :items="categoriaOptions"
          label="Categoria"
          prepend-inner-icon="mdi-folder"
          variant="outlined"
          hide-details
        />
      </v-col>
    </v-row>

    <v-row v-if="equipamentosFiltrados.length" dense>
      <v-col
        v-for="equip in equipamentosFiltrados"
        :key="equip.id"
        cols="12"
        sm="6"
        lg="4"
      >
        <v-card>
          <v-card-title>{{ equip.nome }}</v-card-title>
          <v-card-subtitle>{{ equip.categoria }}</v-card-subtitle>
          <v-card-text>
            <div class="mb-2">
              <strong>Status:</strong>
              <v-chip :color="equip.status === 'disponivel' ? 'success' : 'warning'" size="small" class="ml-2">
                {{ equip.status === 'disponivel' ? 'Disponivel' : 'Reservado' }}
              </v-chip>
            </div>
            <div v-if="equip.patrimonio" class="mb-2">
              <strong>Patrimonio:</strong> {{ equip.patrimonio }}
            </div>
            <div v-if="equip.status === 'reservado'">
              <p class="mb-1"><strong>Por:</strong> {{ equip.reservadoPor }}</p>
              <p class="mb-1"><strong>Ate:</strong> {{ formatarData(equip.reservadoAte) }}</p>
              <p v-if="equip.observacoes"><strong>Obs:</strong> {{ equip.observacoes }}</p>
            </div>
            <p v-else class="text-muted">Disponivel para reserva.</p>
          </v-card-text>
          <v-card-actions>
            <v-btn
              v-if="equip.status === 'disponivel'"
              color="primary"
              @click="abrirReserva(equip)"
            >Reservar</v-btn>
            <v-btn
              v-else
              color="success"
              variant="text"
              @click="liberar(equip)"
            >Liberar</v-btn>
            <v-spacer />
            <v-btn variant="text" color="secondary" @click="copiarResumo(equip)">
              Copiar resumo
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <div v-else class="text-center py-10">
      <v-icon color="grey" size="64">mdi-package-variant</v-icon>
      <p class="mt-4">Nenhum equipamento encontrado com os filtros selecionados.</p>
      <v-btn color="primary" variant="text" @click="limparFiltros">Limpar filtros</v-btn>
    </div>

    <ReservaDialog ref="reservaDialog" @confirm="confirmarReserva" />

    <v-snackbar v-model="snackbar.aberta" :color="snackbar.cor" timeout="2500">
      {{ snackbar.mensagem }}
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useEquipamentos } from '@/composables/useEquipamentos'
import type { Equipamento } from '@/types'
import ReservaDialog from '@/components/ReservaDialog.vue'

const { equipamentos, refresh, reservarEquipamento, liberarEquipamento } = useEquipamentos()

const busca = ref('')
const statusFiltro = ref<'todos' | 'disponivel' | 'reservado'>('todos')
const categoriaFiltro = ref<string>('todas')

const statusOptions = [
  { title: 'Todos', value: 'todos' },
  { title: 'Disponiveis', value: 'disponivel' },
  { title: 'Reservados', value: 'reservado' },
]

const snackbar = reactive({
  aberta: false,
  cor: 'success',
  mensagem: '',
})

const reservaDialog = ref<InstanceType<typeof ReservaDialog> | null>(null)

const categoriaOptions = computed(() => {
  const categorias = new Set<string>()
  equipamentos.value.forEach(equip => {
    if (equip.categoria) categorias.add(equip.categoria)
  })
  return [{ title: 'Todas', value: 'todas' }, ...Array.from(categorias).sort().map(cat => ({ title: cat, value: cat }))]
})

const equipamentosFiltrados = computed(() => {
  const termo = busca.value.trim().toLowerCase()

  return equipamentos.value.filter(equip => {
    const atendeBusca = !termo || equip.nome.toLowerCase().includes(termo) || equip.categoria.toLowerCase().includes(termo)
    const atendeStatus = statusFiltro.value === 'todos' || equip.status === statusFiltro.value
    const atendeCategoria = categoriaFiltro.value === 'todas' || equip.categoria === categoriaFiltro.value
    return atendeBusca && atendeStatus && atendeCategoria
  })
})

const abrirReserva = (equip: Equipamento) => {
  reservaDialog.value?.open(equip)
}

const confirmarReserva = (dados: { id: string; reservadoPor: string; reservadoAte: string; observacoes?: string }) => {
  const atualizado = reservarEquipamento(dados.id, {
    reservadoPor: dados.reservadoPor,
    reservadoAte: dados.reservadoAte,
    observacoes: dados.observacoes,
  })

  if (atualizado) {
    mostrarSnack('Reserva confirmada!')
  }
}

const liberar = (equip: Equipamento) => {
  const atualizado = liberarEquipamento(equip.id)
  if (atualizado) {
    mostrarSnack('Equipamento liberado')
  }
}

const copiarResumo = async (equip: Equipamento) => {
  const resumo = [
    `Equipamento: ${equip.nome}`,
    `Categoria: ${equip.categoria}`,
    equip.patrimonio ? `Patrimonio: ${equip.patrimonio}` : null,
    `Status: ${equip.status}`,
    equip.reservadoPor ? `Reservado por: ${equip.reservadoPor}` : null,
    equip.reservadoAte ? `Reservado ate: ${formatarData(equip.reservadoAte)}` : null,
  ]
    .filter(Boolean)
    .join("\n")

  try {
    await navigator.clipboard.writeText(resumo)
    mostrarSnack('Resumo copiado')
  } catch (error) {
    mostrarSnack('Nao foi possivel copiar', 'error')
    console.error(error)
  }
}

const mostrarSnack = (mensagem: string, cor: string = 'success') => {
  snackbar.mensagem = mensagem
  snackbar.cor = cor
  snackbar.aberta = true
}

const limparFiltros = () => {
  busca.value = ''
  statusFiltro.value = 'todos'
  categoriaFiltro.value = 'todas'
}

const formatarData = (valor?: string) => {
  if (!valor) return 'Sem data'
  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return valor
  return data.toLocaleString()
}

onMounted(() => {
  refresh()
})
</script>

<style scoped>
.mb-1 {
  margin-bottom: 0.25rem;
}
.mb-2 {
  margin-bottom: 0.5rem;
}
.ml-2 {
  margin-left: 0.5rem;
}
.mt-4 {
  margin-top: 1rem;
}
.py-10 {
  padding-top: 2.5rem;
  padding-bottom: 2.5rem;
}
.text-muted {
  color: rgba(255, 255, 255, 0.7);
}
</style>