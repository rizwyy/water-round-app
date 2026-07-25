<template>
  <div
    ref="cardEl"
    class="mb-5 rounded-2xl border border-brand/10 bg-white p-4 sm:p-5"
  >
    <h3 class="mb-3.5 font-display text-base font-semibold text-brand">
      New customer
    </h3>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <label class="mb-1 block text-xs font-medium text-brand/60">Name</label>
        <input
          v-model="name"
          type="text"
          placeholder="Customer name"
          class="field-input"
        />
      </div>
      <div>
        <label class="mb-1 block text-xs font-medium text-brand/60"
          >Locality</label
        >
        <input
          v-model="location"
          type="text"
          placeholder="Locality or street name"
          class="field-input"
        />
      </div>
      <div>
        <label class="mb-1 block text-xs font-medium text-brand/60"
          >WhatsApp number (10-digit Indian mobile)</label
        >
        <input
          v-model="phone"
          type="text"
          placeholder="e.g. 9876543210"
          class="field-input"
        />
      </div>
      <div>
        <label class="mb-1 block text-xs font-medium text-brand/60"
          >Usual refill cycle (days)</label
        >
        <input
          v-model.number="cycleDays"
          type="number"
          :placeholder="String(businessType.cycle)"
          class="field-input"
        />
      </div>
      <div>
        <label class="mb-1 block text-xs font-medium text-brand/60"
          >Price per {{ businessType.unit }} (Rs)</label
        >
        <input
          v-model.number="price"
          type="number"
          placeholder="40"
          class="field-input"
        />
      </div>
    </div>

    <div class="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
      <button
        class="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 sm:w-auto"
        @click="save"
      >
        Save customer
      </button>
      <button
        class="w-full rounded-lg border border-brand/10 px-4 py-2 text-sm text-brand/60 sm:w-auto"
        @click="$emit('cancel')"
      >
        Cancel
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { gsap } from "gsap";
import type { BusinessTypeInfo, CustomerDraft } from "~/types";

const props = defineProps<{ businessType: BusinessTypeInfo }>();
const emit = defineEmits<{ save: [draft: CustomerDraft]; cancel: [] }>();

const cardEl = ref<HTMLElement | null>(null);
const name = ref("");
const location = ref("");
const phone = ref("");
const cycleDays = ref<number | null>(null);
const price = ref(40);

onMounted(() => {
  if (cardEl.value) {
    gsap.from(cardEl.value, {
      height: 0,
      opacity: 0,
      duration: 0.35,
      ease: "power2.out",
    });
  }
});

function save() {
  if (!name.value.trim() || !phone.value.trim()) {
    alert("Enter a name and WhatsApp number.");
    return;
  }
  console.log("Saving customer:", {
    name: name.value.trim(),
    phone: phone.value.trim().replace(/[^0-9]/g, ""),
    cycle_days: cycleDays.value || props.businessType.cycle,
    location: location.value,
    price: price.value || 0,
  });
  emit("save", {
    name: name.value.trim(),
    phone: phone.value.trim().replace(/[^0-9]/g, ""),
    location: location.value.trim() || null,
    cycle_days: cycleDays.value || props.businessType.cycle,
    price: price.value || 0,
  });
  name.value = "";
  phone.value = "";
  location.value = "";
  cycleDays.value = null;
  price.value = 40;
}
</script>

<style scoped>
.field-input {
  @apply w-full rounded-lg border border-brand/10 px-2.5 py-2 text-sm text-brand;
}
</style>
