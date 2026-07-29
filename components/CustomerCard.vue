<template>
  <!-- Mobile layout -->
  <div
    class="customer-card block rounded-2xl border border-brand/10 bg-white p-4 sm:hidden"
  >
    <div class="flex items-start justify-between gap-3">
      <GaugeBar :days-since="daysSince" :cycle-days="customer.cycle_days" />

      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-2">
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

        <p class="mt-1 text-[12.5px] text-brand/60">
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
      </div>
    </div>

    <div class="mt-3 flex flex-col gap-2">
      <p
        class="text-[11px] font-medium"
        :class="isUndoable ? 'text-emerald-700' : 'text-brand/60'"
      >
        {{
          isUndoable
            ? "Delivery logged. Undo if this was a mistake."
            : "Tap once when the delivery is complete."
        }}
      </p>

      <div class="flex flex-wrap gap-2">
        <button
          class="mini-btn min-h-12 flex-1 justify-center px-4 py-3 text-sm font-semibold shadow-sm"
          :class="
            isUndoable
              ? 'bg-emerald-700 text-white hover:bg-emerald-800'
              : 'bg-brand text-white hover:bg-brand-light'
          "
          :disabled="isUndoable || isPending"
          @click="handleDelivered"
        >
          {{
            isPending
              ? "Saving…"
              : isUndoable
                ? "✓ Delivered"
                : "Mark delivered"
          }}
        </button>

        <button
          v-if="isUndoable"
          class="mini-btn min-h-11 border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700"
          @click="$emit('undo-delivery', customer.id)"
        >
          Undo
        </button>
      </div>

      <div class="flex flex-wrap gap-2">
        <a
          class="mini-btn min-h-11 px-3 py-2.5 text-emerald-700"
          :href="whatsappLink"
          target="_blank"
          rel="noopener"
          >Remind on WhatsApp</a
        >
        <button
          v-if="hasDirections"
          class="mini-btn min-h-11 px-3 py-2.5 text-brand-light"
          @click="openDirections"
        >
          Directions
        </button>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-if="customer.balance_due > 0"
          class="mini-btn min-h-11 px-3 py-2.5 text-brand-light"
          @click="$emit('paid', customer.id)"
        >
          Mark paid
        </button>
        <button
          class="mini-btn min-h-11 px-3 py-2.5 text-rose-700"
          @click="confirmRemove"
        >
          Remove
        </button>
      </div>
    </div>
  </div>

  <!-- Desktop layout -->
  <div
    class="customer-card hidden rounded-2xl border border-brand/10 bg-white p-4 sm:flex sm:items-center sm:gap-4"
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

      <div class="mt-2.5 flex flex-col gap-2">
        <p
          class="text-[11px] font-medium"
          :class="isUndoable ? 'text-emerald-700' : 'text-brand/60'"
        >
          {{
            isUndoable
              ? "Delivery logged. Undo if this was a mistake."
              : "Tap once when the delivery is complete."
          }}
        </p>

        <div class="flex flex-wrap gap-2">
          <button
            class="mini-btn min-h-12 flex-1 justify-center px-4 py-3 text-sm font-semibold shadow-sm sm:min-w-[10.5rem] sm:flex-initial"
            :class="
              isUndoable
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-brand text-white hover:bg-brand-light'
            "
            :disabled="isUndoable || isPending"
            @click="handleDelivered"
          >
            {{
              isPending
                ? "Saving…"
                : isUndoable
                  ? "✓ Delivered"
                  : "Mark delivered"
            }}
          </button>

          <button
            v-if="isUndoable"
            class="mini-btn min-h-11 border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700"
            @click="$emit('undo-delivery', customer.id)"
          >
            Undo last delivery
          </button>
        </div>

        <div class="flex flex-wrap gap-2">
          <a
            class="mini-btn min-h-11 px-3 py-2.5 text-emerald-700"
            :href="whatsappLink"
            target="_blank"
            rel="noopener"
            >Remind on WhatsApp</a
          >
          <button
            v-if="hasDirections"
            class="mini-btn min-h-11 px-3 py-2.5 text-brand-light"
            @click="openDirections"
          >
            Directions
          </button>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            v-if="customer.balance_due > 0"
            class="mini-btn min-h-11 px-3 py-2.5 text-brand-light"
            @click="$emit('paid', customer.id)"
          >
            Mark paid
          </button>
          <button
            class="mini-btn min-h-11 px-3 py-2.5 text-rose-700 sm:ml-auto"
            @click="confirmRemove"
          >
            Remove
          </button>
        </div>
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
  undoDelivery: [id: string];
  paid: [id: string];
  remove: [id: string];
}>();

const customersStore = useCustomersStore();

const unit = computed(() => props.businessType.unit);

const daysSince = computed(() =>
  daysBetween(new Date(props.customer.last_delivered), new Date()),
);

const isUndoable = computed(() =>
  customersStore.isUndoableDelivery(props.customer.id),
);
const isPending = computed(() =>
  customersStore.isDeliveryPending(props.customer.id),
);
const hasDirections = computed(
  () =>
    (props.customer.latitude != null && props.customer.longitude != null) ||
    Boolean(props.customer.location || props.customer.address),
);

const sinceSummary = computed(() => {
  const diffMs = Math.max(
    0,
    Date.now() - new Date(props.customer.last_delivered).getTime(),
  );
  const days = Math.floor(diffMs / 86400000);

  return `${days} day${days === 1 ? "" : "s"}`;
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

function handleDelivered() {
  if (isUndoable.value) return;
  emit("delivered", props.customer.id);
}

function openDirections() {
  if (typeof window === "undefined") return;

  const destination =
    props.customer.latitude != null && props.customer.longitude != null
      ? `${props.customer.latitude},${props.customer.longitude}`
      : props.customer.address || props.customer.location || "";

  if (!destination) return;

  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function confirmRemove() {
  if (confirm(`Remove ${props.customer.name} from your round?`)) {
    emit("remove", props.customer.id);
  }
}
</script>

<style scoped>
.mini-btn {
  @apply inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-brand/10 bg-paper px-2.5 py-1.5 text-xs font-medium text-brand hover:bg-emerald-50 sm:w-auto sm:justify-start;
}

.mini-btn:disabled {
  @apply cursor-not-allowed opacity-90;
}
</style>
