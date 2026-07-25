<template>
  <div
    class="customer-card flex flex-col gap-3 rounded-2xl border border-brand/10 bg-white p-4 sm:flex-row sm:items-center sm:gap-4"
  >
    <GaugeBar :days-since="daysSince" :cycle-days="customer.cycle_days" />

    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <div class="min-w-0">
          <span class="block truncate font-medium text-brand">{{
            customer.name
          }}</span>
          <span
            v-if="customer.location"
            class="mt-0.5 block truncate text-[11px] text-brand/60"
          >
            {{ customer.location }}
          </span>
        </div>
        <span
          class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          :class="badgeClass"
          >{{ label }}</span
        >
      </div>

      <p class="mt-0.5 text-[12.5px] text-brand/60">
        {{ sinceSummary }} since last {{ unit }} &middot; cycle
        {{ customer.cycle_days }} days &middot;
        <span
          :class="
            customer.balance_due > 0
              ? 'font-semibold text-rose-700'
              : 'text-brand/50'
          "
        >
          {{
            customer.balance_due > 0
              ? `Rs ${customer.balance_due} due`
              : "settled up"
          }}
        </span>
      </p>

      <div class="mt-2.5 flex flex-wrap gap-2">
        <button class="mini-btn" @click="$emit('delivered', customer.id)">
          Delivered today
        </button>

        <a
          class="mini-btn text-emerald-700"
          :href="whatsappLink"
          target="_blank"
          rel="noopener"
          >Remind on WhatsApp</a
        >

        <button
          v-if="customer.balance_due > 0"
          class="mini-btn text-brand-light"
          @click="$emit('paid', customer.id)"
        >
          Mark paid
        </button>

        <button
          class="mini-btn text-rose-700 sm:ml-auto"
          @click="confirmRemove"
        >
          Remove
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Customer, BusinessTypeInfo } from "~/types";

const props = defineProps<{
  customer: Customer;
  businessType: BusinessTypeInfo;
  ownerName: string;
}>();

const emit = defineEmits<{
  delivered: [id: string];
  paid: [id: string];
  remove: [id: string];
}>();

const unit = computed(() => props.businessType.unit);

const daysSince = computed(() =>
  daysBetween(new Date(props.customer.last_delivered), new Date()),
);

const sinceSummary = computed(() => {
  const diffMs = Math.max(
    0,
    Date.now() - new Date(props.customer.last_delivered).getTime(),
  );
  const totalMinutes = Math.floor(diffMs / 60000);
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;

  const segments: string[] = [];
  if (days > 0) {
    segments.push(`${days} day${days === 1 ? "" : "s"}`);
  }
  if (hours > 0) {
    segments.push(`${hours} hour${hours === 1 ? "" : "s"}`);
  }
  if (days === 0 && hours === 0) {
    segments.push(`${minutes} minute${minutes === 1 ? "" : "s"}`);
  }

  return segments.length > 0 ? segments.join(", ") : "just now";
});

const level = computed(() =>
  urgencyOf(daysSince.value, props.customer.cycle_days),
);

const label = computed(
  () =>
    ({
      fresh: "topped up",
      soon: "due soon",
      over: "overdue",
    })[level.value],
);

const badgeClass = computed(
  () =>
    ({
      fresh: "bg-emerald-50 text-emerald-700",
      soon: "bg-amber-50 text-amber-700",
      over: "bg-rose-50 text-rose-700",
    })[level.value],
);

const whatsappLink = computed(() => {
  const text = encodeURIComponent(
    `Hi ${props.customer.name}, this is ${props.ownerName}. It's been ${daysSince.value} days since your last ${unit.value} - would you like a refill?`,
  );
  return `https://wa.me/${props.customer.phone}?text=${text}`;
});

function confirmRemove() {
  if (confirm(`Remove ${props.customer.name} from your round?`)) {
    emit("remove", props.customer.id);
  }
}
</script>

<style scoped>
.mini-btn {
  @apply inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-brand/10 bg-paper px-2.5 py-1.5 text-xs font-medium text-brand hover:bg-emerald-50 sm:w-auto sm:justify-start;
}
</style>
