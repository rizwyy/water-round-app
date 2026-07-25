<template>
  <div
    class="relative h-16 w-9 flex-shrink-0 overflow-hidden rounded-lg border border-brand/10 bg-emerald-50"
  >
    <div
      ref="fillEl"
      class="absolute bottom-0 left-0 right-0"
      :class="colorClass"
      style="height: 0%"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { gsap } from "gsap";

const props = defineProps<{ daysSince: number; cycleDays: number }>();

const fillEl = ref<HTMLElement | null>(null);

const level = computed(() => urgencyOf(props.daysSince, props.cycleDays));

const colorClass = computed(
  () =>
    ({
      fresh: "bg-blue-600",
      soon: "bg-amber-500",
      over: "bg-rose-600",
    })[level.value],
);

const targetPct = computed(() => {
  const ratio = props.daysSince / props.cycleDays;
  return Math.max(0, Math.min(100, 100 - ratio * 100));
});

function animate() {
  if (!fillEl.value) return;
  gsap.to(fillEl.value, {
    height: `${targetPct.value}%`,
    duration: 0.6,
    ease: "power2.out",
  });
}

onMounted(animate);
watch(targetPct, animate);
</script>
