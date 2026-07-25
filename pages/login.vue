<template>
  <div
    class="flex min-h-screen items-center justify-center bg-paper px-4 py-6 sm:px-5"
  >
    <div
      ref="cardEl"
      class="w-full max-w-sm rounded-2xl border border-brand/10 bg-white p-5 sm:p-8"
    >
      <h1 class="mb-1.5 font-display text-xl font-semibold text-brand">
        {{ mode === "signIn" ? "Sign in" : "Create an account" }}
      </h1>
      <p class="mb-6 text-sm text-brand/60">
        {{
          mode === "signIn"
            ? "Welcome back to your delivery round."
            : "Set up an owner account to start your round."
        }}
      </p>

      <div class="mb-3.5">
        <label class="mb-1.5 block text-xs font-medium text-brand/60"
          >Email</label
        >
        <input
          v-model="email"
          type="email"
          placeholder="you@example.com"
          class="field-input"
        />
      </div>
      <div class="mb-5">
        <label class="mb-1.5 block text-xs font-medium text-brand/60"
          >Password</label
        >
        <input
          v-model="password"
          type="password"
          placeholder="At least 6 characters"
          class="field-input"
        />
      </div>

      <p v-if="errorMsg" class="mb-3.5 text-sm text-rose-700">{{ errorMsg }}</p>

      <button
        class="w-full rounded-lg bg-brand-light py-3 text-sm font-semibold text-white hover:bg-brand disabled:opacity-60"
        :disabled="submitting"
        @click="submit"
      >
        {{ mode === "signIn" ? "Sign in" : "Sign up" }}
      </button>

      <button
        class="mt-3.5 w-full text-center text-xs font-medium text-brand-light"
        @click="mode = mode === 'signIn' ? 'signUp' : 'signIn'"
      >
        {{
          mode === "signIn"
            ? "New here? Create an account"
            : "Already have an account? Sign in"
        }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { gsap } from "gsap";

definePageMeta({ layout: false });

const cardEl = ref<HTMLElement | null>(null);
const email = ref("");
const password = ref("");
const mode = ref<"signIn" | "signUp">("signIn");
const submitting = ref(false);
const errorMsg = ref("");

const supabase = useSupabaseClient();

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

async function submit() {
  errorMsg.value = "";
  if (!email.value.trim() || password.value.length < 6) {
    errorMsg.value = "Enter an email and a password of at least 6 characters.";
    return;
  }

  submitting.value = true;
  const action =
    mode.value === "signIn"
      ? supabase.auth.signInWithPassword({
          email: email.value,
          password: password.value,
        })
      : supabase.auth.signUp({ email: email.value, password: password.value });

  const { error } = await action;
  submitting.value = false;

  if (error) {
    errorMsg.value = error.message;
    return;
  }

  await navigateTo("/");
}
</script>

<style scoped>
.field-input {
  @apply w-full rounded-lg border border-brand/10 px-2.5 py-2.5 text-sm text-brand;
}
</style>
