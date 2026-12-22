export type MmuEncoderDetectionState = 'off' | 'inactive' | 'auto' | null

export const encoderDetectionState = (
  detectionMode: Klipper.MmuEncoderDetectionMode,
  enabled: boolean
): MmuEncoderDetectionState => {
  if (detectionMode === 0) return 'off'
  if (!enabled) return 'inactive'
  if (detectionMode === 2) return 'auto'

  return null
}
