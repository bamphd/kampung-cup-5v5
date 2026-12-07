// stamina.js — sprint drains stamina, rest refills it. A tired player
// runs at walk speed, so stamina shapes when to press and when to hold.
import { STAMINA_MAX, STAMINA_DRAIN, STAMINA_REGEN } from './config.js';

export function createStamina() {
  return { value: STAMINA_MAX };
}

export function updateStamina(st, sprinting, dt) {
  if (sprinting && st.value > 0) {
    st.value = Math.max(0, st.value - STAMINA_DRAIN * dt);
  } else {
    st.value = Math.min(STAMINA_MAX, st.value + STAMINA_REGEN * dt);
  }
}

// Fraction 0..1 of the bar shown under the active player.
export function staminaFrac(st) {
  return st.value / STAMINA_MAX;
}

// A player with an empty tank cannot sprint until it recovers a little.
export function canSprint(st) {
  return st.value > 12;
}
