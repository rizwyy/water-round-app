<template>
  <div
    v-if="profileStore.loading"
    class="flex min-h-screen items-center justify-center text-brand/50"
  >
    Loading…
  </div>

  <OnboardingForm v-else-if="!profileStore.profile" @save="handleOnboard" />

  <div v-else class="min-h-screen pb-16">
    <header class="bg-brand px-4 pb-6 pt-7 text-paper sm:px-5">
      <div
        class="mx-auto flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div class="min-w-0">
          <h1
            class="font-display text-[2.4rem] leading-10 font-bold sm:text-2xl"
          >
            {{ profileStore.profile.business_name }}<br />
          </h1>
        </div>
        <div
          class="flex justify-between items-center gap-2 sm:flex-shrink-0 pt-[2rem]"
        >
          <!-- <button class="settings-btn" @click="changeBusiness">Change business</button> -->
          <button class="settings-btn" @click="signOut">Sign out</button>

          <button
            class="inline-flex items-center rounded-lg bg-emerald-100/20 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 sm:hidden"
            @click="showAddForm = !showAddForm"
          >
            + Add customer
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-3xl px-4 pt-5 sm:px-5">
      <div
        class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="flex flex-wrap gap-2.5 text-sm text-brand/60">
          <span class="stat-pill"
            ><b class="text-brand">{{ customersStore.customers.length }}</b>
            customers</span
          >
          <span class="stat-pill"
            ><b class="text-brand">{{ customersStore.overdueCount }}</b>
            overdue</span
          >
          <span class="stat-pill"
            >Rs
            <b class="text-brand">{{ customersStore.totalPending }}</b>
            pending</span
          >
        </div>
        <button
          class="ml-auto hidden self-end rounded-lg bg-brand-light px-8 py-2.5 text-sm font-semibold text-white hover:bg-brand sm:ml-0 sm:flex sm:w-auto"
          @click="showAddForm = !showAddForm"
        >
          + Add customer
        </button>
      </div>

      <AddCustomerForm
        v-if="showAddForm"
        :business-type="businessType"
        @save="handleAddCustomer"
        @cancel="showAddForm = false"
      />

      <p
        v-if="customersStore.customers.length === 0"
        class="py-16 text-center text-brand/50"
      >
        No customers yet. Add the first one to start tracking
        {{ businessType.unit }}s.
      </p>

      <div v-else ref="listEl" class="flex flex-col gap-3">
        <CustomerCard
          v-for="c in customersStore.sortedByUrgency"
          :key="c.id"
          :customer="c"
          :business-type="businessType"
          :owner-name="profileStore.profile.business_name"
          @delivered="customersStore.markDelivered"
          @undo-delivery="customersStore.undoDelivery"
          @paid="customersStore.markPaid"
          @remove="customersStore.removeCustomer"
        />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { gsap } from "gsap";
import type { BusinessTypeId, CustomerDraft } from "~/types";

const profileStore = useProfileStore();
const customersStore = useCustomersStore();
const supabase = useSupabaseClient();

const showAddForm = ref(false);
const listEl = ref<HTMLElement | null>(null);

const businessType = computed(() =>
  getBusinessType(profileStore.profile?.business_type ?? "other"),
);

onMounted(async () => {
  await profileStore.fetchProfile();
  if (profileStore.profile) {
    await customersStore.fetchCustomers();
  }
});

watch(
  () => customersStore.customers.length,
  async () => {
    await nextTick();
    if (listEl.value) {
      gsap.from(listEl.value.children, {
        opacity: 0,
        y: 10,
        duration: 0.35,
        stagger: 0.05,
        ease: "power2.out",
      });
    }
  },
);

async function handleOnboard(name: string, type: BusinessTypeId) {
  await profileStore.saveProfile(name, type);
  await customersStore.fetchCustomers();
}

async function handleAddCustomer(draft: CustomerDraft) {
  await customersStore.addCustomer(draft);
  showAddForm.value = false;
}

function changeBusiness() {
  if (confirm("Switch to a different business? Customer data stays saved.")) {
    profileStore.reset();
  }
}

async function signOut() {
  await supabase.auth.signOut();
  profileStore.reset();
  customersStore.reset();
  await navigateTo("/login");
}
</script>

<style scoped>
.settings-btn {
  @apply flex-shrink-0 rounded-lg border border-white/30 px-2.5 py-1.5 text-xs text-paper hover:bg-white/10;
}
.stat-pill {
  @apply rounded-full border border-brand/10 bg-white px-3 py-1.5 font-medium;
}
</style>
