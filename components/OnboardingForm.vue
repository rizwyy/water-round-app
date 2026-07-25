<template>
  <div
    class="flex min-h-[70vh] items-center justify-center px-4 py-8 sm:px-5 sm:py-10"
  >
    <div
      ref="cardEl"
      class="w-full max-w-md rounded-2xl border border-brand/10 bg-white p-5 sm:p-8"
    >
      <p
        class="mb-1.5 text-xs font-semibold uppercase tracking-wide text-brand-light"
      >
        Set up your round
      </p>
      <h2 class="mb-1.5 font-display text-xl font-semibold text-brand">
        Tell us about the business
      </h2>
      <p class="mb-6 text-sm text-brand/60">
        This customizes the app's labels and default refill cycle for what's
        actually being delivered.
      </p>

      <div class="mb-4">
        <label class="mb-1.5 block text-xs font-medium text-brand/60"
          >Business or owner's name</label
        >
        <input
          v-model="name"
          type="text"
          placeholder="e.g. Bibin's Water Supply"
          class="field-input"
        />
      </div>

      <div class="mb-5">
        <label class="mb-1.5 block text-xs font-medium text-brand/60"
          >What do you deliver?</label
        >
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="t in BUSINESS_TYPES"
            :key="t.id"
            type="button"
            class="rounded-xl border-[1.5px] px-2 py-2.5 text-sm font-medium"
            :class="
              selected === t.id
                ? 'border-brand-light bg-emerald-50 text-brand'
                : 'border-brand/10 text-brand/60'
            "
            @click="selected = t.id"
          >
            {{ t.label }}
          </button>
        </div>
      </div>

      <button
        class="w-full rounded-lg bg-brand-light py-3 text-sm font-semibold text-white hover:bg-brand"
        @click="submit"
      >
        Continue
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { gsap } from "gsap";
import type { BusinessTypeId } from "~/types";

const emit = defineEmits<{ save: [name: string, type: BusinessTypeId] }>();

const cardEl = ref<HTMLElement | null>(null);
const name = ref("");
const selected = ref<BusinessTypeId | null>(null);

onMounted(() => {
  if (cardEl.value) {
    gsap.from(cardEl.value, {
      y: 16,
      opacity: 0,
      duration: 0.5,
      ease: "power2.out",
    });
  }
});

function submit() {
  if (!name.value.trim() || !selected.value) {
    alert("Enter a name and pick what you deliver.");
    return;
  }
  emit("save", name.value.trim(), selected.value);
}
</script>

<style scoped>
.field-input {
  @apply w-full rounded-lg border border-brand/10 px-2.5 py-2.5 text-sm text-brand;
}
</style>
