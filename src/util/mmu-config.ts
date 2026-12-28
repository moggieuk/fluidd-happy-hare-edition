type Sections = Partial<Record<string, Record<string, unknown>>>

export const mmuEffectiveConfig = (
  settings: Sections,
  changes: Sections,
  unitName: string
): Record<string, unknown> => {
  const toolhead = settings[`mmu_unit ${unitName}`.toLowerCase()]?.toolhead
  const sections = ['mmu', 'mmu_parameters', `mmu_unit_parameters ${unitName}`.toLowerCase()]
  if (typeof toolhead === 'string') sections.push(`mmu_toolhead ${toolhead}`.toLowerCase())

  return Object.assign(
    {},
    ...sections.map(section => ({ ...settings[section], ...changes[section] }))
  )
}
