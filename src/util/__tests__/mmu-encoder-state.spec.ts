import { encoderDetectionState } from '../mmu-encoder-state'

describe('encoderDetectionState', () => {
  it.each([
    [0, false, 'off'],
    [0, true, 'off'],
    [1, false, 'inactive'],
    [2, false, 'inactive'],
    [1, true, null],
    [2, true, 'auto']
  ] as const)('mode %s with enabled %s is %s', (detectionMode, enabled, expected) => {
    expect(encoderDetectionState(detectionMode, enabled)).toBe(expected)
  })
})
