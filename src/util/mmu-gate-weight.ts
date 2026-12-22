import type { MmuGateDetails } from '@/types'

export interface MmuGateWeight {
  remaining: number
  total: number
}

interface SpoolWeight {
  remaining_weight?: number
  filament?: { weight?: number }
}

const mmuGateWeight = (
  spool: SpoolWeight | undefined,
  details: Pick<MmuGateDetails, 'remainingWeight' | 'initialWeight'>
): MmuGateWeight | null => {
  if (spool) {
    const remaining = spool.remaining_weight ?? null
    const total = spool.filament?.weight ?? null

    return remaining === null || total === null ? null : { remaining, total }
  }

  if (details.initialWeight <= 0 || details.remainingWeight < 0) return null

  return { remaining: details.remainingWeight, total: details.initialWeight }
}

export default mmuGateWeight
