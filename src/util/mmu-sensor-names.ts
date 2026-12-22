const v3SensorNames = {
  mmu_entry: 'mmu_pre_gate',
  mmu_exit: 'mmu_gear',
  mmu_shared_exit: 'mmu_gate'
} as const

export const withV4SensorNames = (
  sensors: Record<string, boolean | null>
): Record<string, boolean | null> => {
  const result = { ...sensors }

  for (const [v4Name, v3Name] of Object.entries(v3SensorNames)) {
    if (!(v4Name in result) && v3Name in result) {
      result[v4Name] = result[v3Name]
    }
  }

  return result
}

export const v4SensorName = (name: string): string =>
  Object.entries(v3SensorNames).find(([, v3Name]) => v3Name === name)?.[0] ?? name
