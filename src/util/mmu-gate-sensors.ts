export type MmuGateSensor = {
  name: string
  enabled: boolean
  filamentDetected: boolean
}

const GATE_SENSOR_PREFIXES = ['mmu_entry', 'mmu_exit']

const GATE_SENSOR_OBJECT = /^filament_switch_sensor mmu_(?:entry|exit)_\d+$/

export const hasMmuGateSensors = (printer: Partial<Klipper.PrinterState>): boolean =>
  Object.keys(printer).some(key => GATE_SENSOR_OBJECT.test(key))

const mmuGateSensors = (printer: Partial<Klipper.PrinterState>, gate: number): MmuGateSensor[] =>
  GATE_SENSOR_PREFIXES.flatMap(prefix => {
    const name = `${prefix}_${gate}`
    const sensor = printer[`filament_switch_sensor ${name}`]
    if (sensor == null) return []

    return [{ name, enabled: sensor.enabled, filamentDetected: sensor.filament_detected }]
  })

export default mmuGateSensors
