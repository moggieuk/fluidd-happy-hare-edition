import { mmuSettings } from '../mmu-settings'

describe('mmuSettings', () => {
  it('reads the v3 mmu section', () => {
    const settings = { mmu: { gate_homing_endstop: 'mmu_gate', t_macro_color: 'gatemap' } }

    expect(mmuSettings(settings, {}, '')).toEqual(settings.mmu)
  })

  it('merges the v4 machine and unit sections, with live changes', () => {
    const settings = {
      mmu_parameters: { t_macro_color: 'slicer' },
      'mmu_unit_parameters box_a': { gate_homing_endstop: 'mmu_exit' },
      'mmu_unit_parameters box_b': { gate_homing_endstop: 'encoder', extruder_force_homing: 0 }
    }
    const changes = {
      mmu_parameters: { t_macro_color: 'allgates' },
      'mmu_unit_parameters box_b': { extruder_force_homing: 1 }
    }

    expect(mmuSettings(settings, changes, 'Box_B')).toEqual({
      t_macro_color: 'allgates',
      gate_homing_endstop: 'encoder',
      extruder_force_homing: 1
    })
  })
})
