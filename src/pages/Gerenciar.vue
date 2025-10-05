<template>
  <v-container>
    <v-card>
      <v-card-title class="d-flex justify-space-between align-center">
        <span>Gerenciar equipamentos</span>
        <v-btn icon variant="text" @click="refresh()">
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-table density="comfortable">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Categoria</th>
              <th>Status</th>
              <th>Responsavel</th>
              <th>Reservado ate</th>
              <th class="text-right">Acoes</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="equip in equipamentos" :key="equip.id">
              <td>{{ equip.nome }}</td>
              <td>{{ equip.categoria }}</td>
              <td>
                <v-chip :color="equip.status === 'disponivel' ? 'success' : 'warning'" size="small">
                  {{ equip.status === 'disponivel' ? 'Disponivel' : 'Reservado' }}
                </v-chip>
              </td>
              <td>{{ equip.reservadoPor ?? '-' }}</td>
              <td>{{ equip.reservadoAte ? formatarData(equip.reservadoAte) : '-' }}</td>
              <td class="text-right">
                <v-btn icon variant="text" color="primary" :title="'Editar ' + equip.nome" @click="abrirEdicao(equip)">
                  <v-icon>mdi-pencil</v-icon>
                </v-btn>
                <v-btn
                  icon
                  variant="text"
                  color="secondary"
                  :title="equip.status === 'disponivel' ? 'Reservar' : 'Liberar'"
                  @click="equip.status === 'disponivel' ? abrirReserva(equip) : liberar(equip)"
                >
                  <v-icon>{{ equip.status === 'disponivel' ? 'mdi-calendar-check' : 'mdi-lock-open-variant' }}</v-icon>
                </v-btn>
                <v-btn icon variant="text" color="error" :title="'Remover ' + equip.nome" @click="confirmarRemocao(equip)">
                  <v-icon>mdi-delete</v-icon>
                </v-btn>
              </td>
            </tr>
            <tr v-if="!equipamentos.length">
              <td colspan="6" class="text-center py-6">
                Nenhum equipamento cadastrado ainda.
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>

    <v-dialog v-model="dialogEdicao" max-width="760">
      <EquipamentoForm
        v-if="equipamentoSelecionado"
        :initial-value="equipamentoSelecionado"
        title="Editar equipamento"
        submit-label="Salvar alteracoes"
        @submit="salvarEdicao"
        @cancel="fecharDialogo"
      />
    </v-dialog>

    <ReservaDialog ref="reservaDialog" @confirm="confirmarReserva" />

    <v-dialog v-model="dialogRemocao" max-width="420">
      <v-card>
        <v-card-title class="text-h6">Confirmar remocao</v-card-title>
        <v-card-text>
          Tem certeza de que deseja remover "{{ equipamentoSelecionado?.nome }}"?
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogRemocao = false">Cancelar</v-btn>
          <v-btn color="error" @click="remover">Remover</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.aberta" :color="snackbar.cor" timeout="2500">
      {{ snackbar.mensagem }}
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import EquipamentoForm from '@/components/EquipamentoForm.vue'
import ReservaDialog from '@/components/ReservaDialog.vue'
import { useEquipamentos } from '@/composables/useEquipamentos'
import type { Equipamento } from '@/types'

const { equipamentos, refresh, updateEquipamento, deleteEquipamento, reservarEquipamento, liberarEquipamento } = useEquipamentos()

const equipamentoSelecionado = ref<Equipamento | null>(null)
const dialogEdicao = ref(false)
const dialogRemocao = ref(false)
const reservaDialog = ref<InstanceType<typeof ReservaDialog> | null>(null)

const snackbar = reactive({
  aberta: false,
  cor: 'success',
  mensagem: '',
})

const abrirEdicao = (equip: Equipamento) => {
  equipamentoSelecionado.value = { ...equip }
  dialogEdicao.value = true
}

const fecharDialogo = () => {
  dialogEdicao.value = false
  setTimeout(() => {
    equipamentoSelecionado.value = null
  }, 200)
}

const salvarEdicao = (payload: Omit<Equipamento, 'id'> & { id?: string }) => {
  if (!equipamentoSelecionado.value) return
  const { id: _ignored, ...rest } = payload
  const atualizado = updateEquipamento(equipamentoSelecionado.value.id, rest)
  if (atualizado) {
    mostrarSnack('Equipamento atualizado')
    fecharDialogo()
  }
}

const confirmarRemocao = (equip: Equipamento) => {
  equipamentoSelecionado.value = equip
  dialogRemocao.value = true
}

const remover = () => {
  if (!equipamentoSelecionado.value) return
  const removido = deleteEquipamento(equipamentoSelecionado.value.id)
  if (removido) {
    mostrarSnack('Equipamento removido', 'error')
  }
  dialogRemocao.value = false
  equipamentoSelecionado.value = null
}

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
    mostrarSnack('Reserva atualizada')
  }
}

const liberar = (equip: Equipamento) => {
  const atualizado = liberarEquipamento(equip.id)
  if (atualizado) {
    mostrarSnack('Equipamento liberado')
  }
}

const mostrarSnack = (mensagem: string, cor: string = 'success') => {
  snackbar.mensagem = mensagem
  snackbar.cor = cor
  snackbar.aberta = true
}

const formatarData = (valor: string) => {
  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return valor
  return data.toLocaleString()
}
</script>

<style scoped>
.py-6 {
  padding-top: 1.5rem;
  padding-bottom: 1.5rem;
}
</style>
