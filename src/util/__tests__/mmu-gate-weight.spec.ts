import mmuGateWeight from '../mmu-gate-weight'

const unknown = { remainingWeight: -1, initialWeight: -1 }

describe('mmuGateWeight', () => {
  it('prefers the Spoolman spool', () => {
    const spool = { remaining_weight: 200, filament: { weight: 750 } }

    expect(mmuGateWeight(spool, { remainingWeight: 650, initialWeight: 1000 })).toEqual({
      remaining: 200,
      total: 750
    })
  })

  it('returns null when the Spoolman spool has no weights', () => {
    expect(
      mmuGateWeight({ filament: {} }, { remainingWeight: 650, initialWeight: 1000 })
    ).toBeNull()
  })

  it('falls back to the Happy Hare weights without a Spoolman spool', () => {
    expect(mmuGateWeight(undefined, { remainingWeight: 650, initialWeight: 1000 })).toEqual({
      remaining: 650,
      total: 1000
    })
  })

  it.each([
    ['unknown weights', unknown],
    ['an unknown initial weight', { remainingWeight: 650, initialWeight: -1 }],
    ['an unknown remaining weight', { remainingWeight: -1, initialWeight: 1000 }]
  ])('returns null for %s', (_, details) => {
    expect(mmuGateWeight(undefined, details)).toBeNull()
  })
})
