<template>
  <div class="holiday-garland" aria-hidden="true">
    <span v-for="bulb in 9" :key="bulb" class="holiday-garland__bulb" />
  </div>
</template>

<style scoped>
.holiday-garland {
  position: relative;
  display: flex;
  min-width: 0;
  height: 1.625rem;
  justify-content: space-between;
  gap: 0.125rem;
  padding-inline: 0.25rem;
  overflow: hidden;
  pointer-events: none;
}

.holiday-garland::before,
.holiday-garland::after {
  position: absolute;
  top: -0.5rem;
  width: 50%;
  height: 1rem;
  border-bottom: 1px solid color-mix(in srgb, var(--ui-text-muted) 60%, transparent);
  border-radius: 50%;
  content: '';
}

.holiday-garland::before {
  left: 0;
}

.holiday-garland::after {
  right: 0;
}

.holiday-garland__bulb {
  position: relative;
  z-index: 1;
  flex: 0 1 0.375rem;
  height: 0.5rem;
  margin-top: 0.25rem;
  border-radius: 50%;
  background: #e8b76d;
  box-shadow: 0 0 0.35rem #e8b76659;
}

.holiday-garland__bulb:is(:nth-child(2), :nth-child(4), :nth-child(6), :nth-child(8)) {
  margin-top: 0.4375rem;
  background: #82c8bd;
  box-shadow: 0 0 0.35rem #82c8bd59;
}

.holiday-garland__bulb:is(:nth-child(3), :nth-child(7)) {
  margin-top: 0.5rem;
  background: #e18e92;
  box-shadow: 0 0 0.35rem #e18e9259;
}
</style>
