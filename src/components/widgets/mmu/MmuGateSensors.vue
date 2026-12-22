<template>
  <div
    v-if="hasGateSensors"
    class="mmu-gate-sensors"
  >
    <v-tooltip
      v-for="sensor in sensors"
      :key="sensor.name"
      top
      :open-delay="500"
    >
      <template #activator="{ on, attrs }">
        <span
          class="mmu-gate-sensors__sensor"
          :class="{
            'mmu-gate-sensors__sensor--detected': sensor.enabled && sensor.filamentDetected,
            'mmu-gate-sensors__sensor--disabled': !sensor.enabled
          }"
          v-bind="attrs"
          v-on="on"
        />
      </template>
      <span>{{ sensor.name }}</span>
    </v-tooltip>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator'
import mmuGateSensors, { hasMmuGateSensors } from '@/util/mmu-gate-sensors'
import type { MmuGateSensor } from '@/util/mmu-gate-sensors'

@Component({})
export default class MmuGateSensors extends Vue {
  @Prop({ type: Number, required: true })
  readonly gateIndex!: number

  get hasGateSensors(): boolean {
    return hasMmuGateSensors(this.$typedState.printer.printer)
  }

  get sensors(): MmuGateSensor[] {
    return mmuGateSensors(this.$typedState.printer.printer, this.gateIndex)
  }
}
</script>

<style scoped>
.mmu-gate-sensors {
  display: flex;
  justify-content: center;
  gap: 4px;
  min-height: 8px;
  margin-bottom: 2px;
}

.mmu-gate-sensors__sensor {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1px solid #808080;
}

.mmu-gate-sensors__sensor--detected {
  background-color: limegreen;
  border-color: limegreen;
}

.mmu-gate-sensors__sensor--disabled {
  border-style: dashed;
  opacity: 0.5;
}
</style>
