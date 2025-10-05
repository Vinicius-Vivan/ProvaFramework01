import { ref, watch } from 'vue'
import type { Equipamento, EquipStatus } from '@/types'

const STORAGE_KEY = 'equipamentos-reservas'

const ensureId = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2))

const sanitizeFromStorage = (candidate: any): Equipamento | null => {
  if (!candidate || typeof candidate !== 'object') return null

  const status: EquipStatus = candidate.status === 'reservado' ? 'reservado' : 'disponivel'

  return {
    id: String(candidate.id ?? ensureId()),
    nome: String(candidate.nome ?? ''),
    categoria: String(candidate.categoria ?? ''),
    patrimonio: candidate.patrimonio ? String(candidate.patrimonio) : undefined,
    status,
    reservadoPor: candidate.reservadoPor ? String(candidate.reservadoPor) : undefined,
    reservadoAte: candidate.reservadoAte ? String(candidate.reservadoAte) : undefined,
    observacoes: candidate.observacoes ? String(candidate.observacoes) : undefined,
  }
}

const safeParse = (raw: string | null): Equipamento[] => {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(sanitizeFromStorage).filter(Boolean) as Equipamento[] : []
  } catch (error) {
    console.warn('Falha ao ler equipamentos do localStorage', error)
    return []
  }
}

const equipamentos = ref<Equipamento[]>(safeParse(typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY)))

const persist = () => {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(equipamentos.value))
}

watch(equipamentos, persist, { deep: true })

export const useEquipamentos = () => {
  const refresh = () => {
    if (typeof localStorage === 'undefined') return
    equipamentos.value = safeParse(localStorage.getItem(STORAGE_KEY))
  }

  const createEquipamento = (payload: Omit<Equipamento, 'id' | 'status'> & { status?: EquipStatus }) => {
    const novo: Equipamento = {
      id: ensureId(),
      status: payload.status ?? 'disponivel',
      nome: payload.nome.trim(),
      categoria: payload.categoria.trim(),
      patrimonio: payload.patrimonio?.trim() || undefined,
      reservadoPor: payload.reservadoPor?.trim() || undefined,
      reservadoAte: payload.reservadoAte || undefined,
      observacoes: payload.observacoes?.trim() || undefined,
    }

    equipamentos.value = [...equipamentos.value, novo]
    return novo
  }

  const updateEquipamento = (id: string, patch: Partial<Equipamento>) => {
    const index = equipamentos.value.findIndex(equip => equip.id === id)
    if (index === -1) return null

    const atual = equipamentos.value[index]
    const nextStatus: EquipStatus = (patch.status ?? atual.status) === 'reservado' ? 'reservado' : 'disponivel'

    const atualizado: Equipamento = {
      ...atual,
      ...patch,
      id: atual.id,
      status: nextStatus,
    }

    if (patch.nome !== undefined) {
      atualizado.nome = patch.nome.trim()
    }

    if (patch.categoria !== undefined) {
      atualizado.categoria = patch.categoria.trim()
    }

    if (patch.patrimonio !== undefined) {
      atualizado.patrimonio = patch.patrimonio.trim() || undefined
    }

    if (patch.observacoes !== undefined) {
      const trimmed = patch.observacoes.trim()
      atualizado.observacoes = trimmed || undefined
    }

    if (patch.reservadoPor !== undefined) {
      const trimmed = patch.reservadoPor.trim()
      atualizado.reservadoPor = trimmed || undefined
    } else if (nextStatus === 'disponivel') {
      atualizado.reservadoPor = undefined
    }

    if (patch.reservadoAte !== undefined) {
      atualizado.reservadoAte = patch.reservadoAte || undefined
    } else if (nextStatus === 'disponivel') {
      atualizado.reservadoAte = undefined
    }

    equipamentos.value = [
      ...equipamentos.value.slice(0, index),
      atualizado,
      ...equipamentos.value.slice(index + 1),
    ]

    return atualizado
  }

  const deleteEquipamento = (id: string) => {
    const before = equipamentos.value.length
    equipamentos.value = equipamentos.value.filter(equip => equip.id !== id)
    return equipamentos.value.length !== before
  }

  const reservarEquipamento = (id: string, dados: { reservadoPor: string; reservadoAte: string; observacoes?: string }) => {
    const observacao = dados.observacoes?.trim()

    return updateEquipamento(id, {
      status: 'reservado',
      reservadoPor: dados.reservadoPor.trim(),
      reservadoAte: dados.reservadoAte,
      observacoes: observacao ? observacao : undefined,
    })
  }

  const liberarEquipamento = (id: string) => {
    return updateEquipamento(id, {
      status: 'disponivel',
      reservadoPor: undefined,
      reservadoAte: undefined,
      observacoes: undefined,
    })
  }

  const getById = (id: string) => equipamentos.value.find(equip => equip.id === id) ?? null

  return {
    equipamentos,
    refresh,
    createEquipamento,
    updateEquipamento,
    deleteEquipamento,
    reservarEquipamento,
    liberarEquipamento,
    getById,
  }
}



