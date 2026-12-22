import mmuGateSensors, { hasMmuGateSensors } from '../mmu-gate-sensors'

const sensor = (filament_detected: boolean, enabled = true) => ({ filament_detected, enabled })

describe('mmuGateSensors', () => {
  it("returns the gate's own entry and exit sensors", () => {
    const printer = {
      'filament_switch_sensor mmu_entry_5': sensor(true),
      'filament_switch_sensor mmu_exit_5': sensor(false),
      'filament_switch_sensor mmu_entry_4': sensor(true)
    } as Partial<Klipper.PrinterState>

    expect(mmuGateSensors(printer, 5)).toEqual([
      { name: 'mmu_entry_5', enabled: true, filamentDetected: true },
      { name: 'mmu_exit_5', enabled: true, filamentDetected: false }
    ])
  })

  it('returns only the sensors the gate has', () => {
    const printer = {
      'filament_switch_sensor mmu_exit_0': sensor(true, false)
    } as Partial<Klipper.PrinterState>

    expect(mmuGateSensors(printer, 0)).toEqual([
      { name: 'mmu_exit_0', enabled: false, filamentDetected: true }
    ])
  })

  it('returns nothing without per-gate sensors', () => {
    const printer = {
      'filament_switch_sensor runout': sensor(true)
    } as Partial<Klipper.PrinterState>

    expect(mmuGateSensors(printer, 0)).toEqual([])
  })
})

describe('hasMmuGateSensors', () => {
  it('is true when any gate has an entry or exit sensor', () => {
    const printer = {
      'filament_switch_sensor mmu_exit_3': sensor(false)
    } as Partial<Klipper.PrinterState>

    expect(hasMmuGateSensors(printer)).toBe(true)
  })

  it('ignores other filament sensors', () => {
    const printer = {
      'filament_switch_sensor unit0:mmu_shared_exit': sensor(true),
      'filament_switch_sensor runout': sensor(true)
    } as Partial<Klipper.PrinterState>

    expect(hasMmuGateSensors(printer)).toBe(false)
  })
})
