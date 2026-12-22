const FILAMENT_POS_UNLOADED = 0
const FILAMENT_POS_LOADED = 10
const GATE_EMPTY = 0

export interface MmuGateMenuState {
  selectedGate: number
  filamentPos: number
  gateStatus: number[]
  firstGate: number
  numGates: number
  canCrossload: boolean
  nfcReaders?: string[]
  nfc?: Klipper.MmuNfcState[]
  td1?: Klipper.MmuTd1State[]
  gateTd1Color?: string[]
}

export type MmuTd1Action =
  | 'measure'
  | 'measure_moves'
  | 'apply_color'
  | 'auto_on'
  | 'auto_off'
  | 'enable'
  | 'disable'

export interface MmuTd1MenuItem {
  action: MmuTd1Action
  command: string
  disabled: boolean
}

const isLoaded = (state: MmuGateMenuState) => state.filamentPos === FILAMENT_POS_LOADED

const isUnloaded = (state: MmuGateMenuState) => state.filamentPos === FILAMENT_POS_UNLOADED

const isEmpty = (state: MmuGateMenuState, gate: number) => state.gateStatus[gate] === GATE_EMPTY

const isOnUnit = (state: MmuGateMenuState, gate: number) =>
  gate >= state.firstGate && gate < state.firstGate + state.numGates

export const canPreload = (state: MmuGateMenuState, gate: number): boolean =>
  gate === state.selectedGate ? !isLoaded(state) : state.canCrossload

export const canLoad = (state: MmuGateMenuState, gate: number): boolean =>
  gate === state.selectedGate && isUnloaded(state)

export const canUnload = (state: MmuGateMenuState, gate: number): boolean =>
  gate === state.selectedGate && !isUnloaded(state)

export const hasNfcReader = (state: MmuGateMenuState, gate: number): boolean =>
  !!state.nfcReaders?.[gate - state.firstGate]

export const canScanNfc = (state: MmuGateMenuState, gate: number): boolean => {
  const readerDisabled = (state.nfc ?? []).some(unit => unit.gates?.[gate]?.enabled === false)
  if (readerDisabled || isEmpty(state, gate)) return false
  if (gate === state.selectedGate) return !isLoaded(state)

  return isUnloaded(state) || !isOnUnit(state, state.selectedGate) || state.canCrossload
}

const canMeasureTd1WithMove = (state: MmuGateMenuState, gate: number): boolean => {
  if (isEmpty(state, gate)) return false
  if (gate === state.selectedGate) return isUnloaded(state)

  return isUnloaded(state) || state.canCrossload
}

export const td1MenuItems = (state: MmuGateMenuState, gate: number): MmuTd1MenuItem[] => {
  const td1State = state.td1?.[gate] ?? ''
  if (gate < 0 || td1State === '') return []

  const command = (params: string) => `MMU_TD1 GATE=${gate} ${params}`
  if (td1State === 'disabled') {
    return [{ action: 'enable', command: command('ENABLE=1'), disabled: false }]
  }

  const measure: MmuTd1MenuItem =
    gate === state.selectedGate && isLoaded(state)
      ? { action: 'measure', command: command('REGISTER=1'), disabled: false }
      : {
          action: 'measure_moves',
          command: `MMU_CHECK_GATE GATE=${gate} TD1_UPDATE=1`,
          disabled: !canMeasureTd1WithMove(state, gate)
        }
  const auto: MmuTd1MenuItem =
    td1State === 'auto'
      ? { action: 'auto_off', command: command('AUTO=0'), disabled: false }
      : { action: 'auto_on', command: command('AUTO=1'), disabled: false }

  return [
    measure,
    {
      action: 'apply_color',
      command: command('SET_COLOR=1'),
      disabled: !state.gateTd1Color?.[gate]
    },
    auto,
    { action: 'disable', command: command('ENABLE=0'), disabled: false }
  ]
}
