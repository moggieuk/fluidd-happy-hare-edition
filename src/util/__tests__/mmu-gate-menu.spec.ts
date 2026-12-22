import type { MmuGateMenuState } from '../mmu-gate-menu'
import {
  canLoad,
  canPreload,
  canScanNfc,
  canUnload,
  hasNfcReader,
  td1MenuItems
} from '../mmu-gate-menu'

const UNLOADED = 0
const IN_BOWDEN = 3
const LOADED = 10

const menuState = (overrides: Partial<MmuGateMenuState> = {}): MmuGateMenuState => ({
  selectedGate: 0,
  filamentPos: UNLOADED,
  gateStatus: [1, 1, 1, 1],
  firstGate: 0,
  numGates: 4,
  canCrossload: false,
  ...overrides
})

describe('canPreload', () => {
  it('preloads the selected gate, unless it is loaded', () => {
    expect(canPreload(menuState(), 0)).toBe(true)
    expect(canPreload(menuState({ filamentPos: LOADED }), 0)).toBe(false)
  })

  it('preloads another gate only where the unit can crossload', () => {
    expect(canPreload(menuState(), 1)).toBe(false)
    expect(canPreload(menuState({ canCrossload: true }), 1)).toBe(true)
  })
})

describe('canLoad and canUnload', () => {
  it('loads the selected gate when unloaded, and unloads it otherwise', () => {
    expect(canLoad(menuState(), 0)).toBe(true)
    expect(canUnload(menuState(), 0)).toBe(false)
    expect(canLoad(menuState({ filamentPos: IN_BOWDEN }), 0)).toBe(false)
    expect(canUnload(menuState({ filamentPos: IN_BOWDEN }), 0)).toBe(true)
  })

  it('acts on the selected gate only', () => {
    expect(canLoad(menuState(), 1)).toBe(false)
    expect(canUnload(menuState({ filamentPos: LOADED }), 1)).toBe(false)
  })
})

describe('NFC scan', () => {
  const nfcReaders = ['nfc0', 'nfc1', '', 'nfc3']

  it('is offered only for a gate with its own reader', () => {
    expect(hasNfcReader(menuState({ nfcReaders }), 1)).toBe(true)
    expect(hasNfcReader(menuState({ nfcReaders }), 2)).toBe(false)
    expect(hasNfcReader(menuState(), 1)).toBe(false)
    expect(hasNfcReader(menuState({ nfcReaders, firstGate: 4 }), 5)).toBe(true)
  })

  it('needs an enabled reader and a gate with filament', () => {
    expect(canScanNfc(menuState(), 1)).toBe(true)
    expect(canScanNfc(menuState({ gateStatus: [1, 0, 1, 1] }), 1)).toBe(false)
    expect(
      canScanNfc(menuState({ nfc: [{ unit: 'unit0', gates: { 1: { enabled: false } } }] }), 1)
    ).toBe(false)
  })

  it('needs the filament of another gate out of the way, unless the unit can crossload', () => {
    const loaded = { filamentPos: LOADED }

    expect(canScanNfc(menuState(loaded), 0)).toBe(false)
    expect(canScanNfc(menuState(loaded), 1)).toBe(false)
    expect(canScanNfc(menuState({ ...loaded, canCrossload: true }), 1)).toBe(true)
    expect(canScanNfc(menuState({ ...loaded, selectedGate: 5 }), 1)).toBe(true)
  })
})

describe('td1MenuItems', () => {
  const td1: Klipper.MmuTd1State[] = ['auto', 'enabled', '', 'disabled']

  it('is empty for a gate without a scanner in its path', () => {
    expect(td1MenuItems(menuState({ td1 }), 2)).toEqual([])
    expect(td1MenuItems(menuState(), 1)).toEqual([])
  })

  it('measures by moving the filament past the scanner, unless the gate is loaded', () => {
    expect(td1MenuItems(menuState({ td1 }), 1)).toEqual([
      { action: 'measure_moves', command: 'MMU_CHECK_GATE GATE=1 TD1_UPDATE=1', disabled: false },
      { action: 'apply_color', command: 'MMU_TD1 GATE=1 SET_COLOR=1', disabled: true },
      { action: 'auto_on', command: 'MMU_TD1 GATE=1 AUTO=1', disabled: false },
      { action: 'disable', command: 'MMU_TD1 GATE=1 ENABLE=0', disabled: false }
    ])

    const loaded = td1MenuItems(menuState({ td1, filamentPos: LOADED }), 0)
    expect(loaded[0]).toEqual({
      action: 'measure',
      command: 'MMU_TD1 GATE=0 REGISTER=1',
      disabled: false
    })
    expect(loaded[2]).toEqual({
      action: 'auto_off',
      command: 'MMU_TD1 GATE=0 AUTO=0',
      disabled: false
    })
  })

  it('cannot move the filament of a gate while another is loaded on a unit without crossload', () => {
    expect(td1MenuItems(menuState({ td1, filamentPos: LOADED }), 1)[0].disabled).toBe(true)
    expect(
      td1MenuItems(menuState({ td1, filamentPos: LOADED, canCrossload: true }), 1)[0].disabled
    ).toBe(false)
    expect(td1MenuItems(menuState({ td1, gateStatus: [1, 0, 1, 1] }), 1)[0].disabled).toBe(true)
  })

  it('applies the measured color once there is one', () => {
    expect(td1MenuItems(menuState({ td1, gateTd1Color: ['', 'FF0000'] }), 1)[1].disabled).toBe(
      false
    )
  })

  it('only offers to enable a disabled scanner', () => {
    expect(td1MenuItems(menuState({ td1 }), 3)).toEqual([
      { action: 'enable', command: 'MMU_TD1 GATE=3 ENABLE=1', disabled: false }
    ])
  })
})
