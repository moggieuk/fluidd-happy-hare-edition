import { v4SensorName, withV4SensorNames } from '../mmu-sensor-names'

describe('withV4SensorNames', () => {
  it('keeps Happy Hare v4 sensor names', () => {
    const sensors = { mmu_entry: true, mmu_exit: false, mmu_shared_exit: null, extruder: true }

    expect(withV4SensorNames(sensors)).toEqual(sensors)
  })

  it('adds v4 names for Happy Hare v3 sensors', () => {
    expect(withV4SensorNames({ mmu_pre_gate: true, mmu_gear: false, mmu_gate: null })).toEqual({
      mmu_pre_gate: true,
      mmu_gear: false,
      mmu_gate: null,
      mmu_entry: true,
      mmu_exit: false,
      mmu_shared_exit: null
    })
  })

  it('prefers the v4 name, when both are present', () => {
    expect(withV4SensorNames({ mmu_entry: true, mmu_pre_gate: false }).mmu_entry).toBe(true)
  })

  it('adds no gate sensor, when neither name is present', () => {
    expect(withV4SensorNames({ toolhead: true })).toEqual({ toolhead: true })
  })
})

describe('v4SensorName', () => {
  it.each([
    ['mmu_gate', 'mmu_shared_exit'],
    ['mmu_gear', 'mmu_exit'],
    ['mmu_pre_gate', 'mmu_entry'],
    ['mmu_shared_exit', 'mmu_shared_exit'],
    ['mmu_exit', 'mmu_exit'],
    ['encoder', 'encoder'],
    ['extruder', 'extruder']
  ])('reads %s as %s', (name, expected) => {
    expect(v4SensorName(name)).toBe(expected)
  })
})
