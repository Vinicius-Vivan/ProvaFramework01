export type EquipStatus = 'disponivel' | 'reservado'

export type Equipamento = {
    id: string
    nome: string
    categoria: string
    patrimonio?: string
    status: EquipStatus
    reservadoPor?: string
    reservadoAte?: string // formato ISO, exemplo: 2025-10-05T15:00
    observacoes?: string
}
