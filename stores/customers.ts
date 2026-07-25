import { defineStore } from "pinia";
import type { Customer, CustomerDraft } from "~/types";

export const useCustomersStore = defineStore("customers", {
  state: () => ({
    customers: [] as Customer[],
    loading: false,
  }),

  getters: {
    overdueCount: (state) => {
      const now = new Date();
      return state.customers.filter((c) => {
        const daysSince = daysBetween(new Date(c.last_delivered), now);
        return daysSince / c.cycle_days >= 1;
      }).length;
    },
    totalPending: (state) =>
      state.customers.reduce((sum, c) => sum + (c.balance_due || 0), 0),
    sortedByUrgency: (state) => {
      const now = new Date();
      return [...state.customers].sort((a, b) => {
        const ra = daysBetween(new Date(a.last_delivered), now) / a.cycle_days;
        const rb = daysBetween(new Date(b.last_delivered), now) / b.cycle_days;
        return rb - ra;
      });
    },
  },

  actions: {
    async fetchCustomers() {
      const supabase = useSupabaseClient();
      const user = useSupabaseUser();
      if (!user.value) return;

      this.loading = true;
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("owner_id", user.value.id)
        .order("created_at", { ascending: true });

      if (!error) this.customers = (data as Customer[]) ?? [];
      this.loading = false;
    },

    async addCustomer(draft: CustomerDraft) {
      const supabase = useSupabaseClient();
      const user = useSupabaseUser();
      if (!user.value) return;

      const { data, error } = await supabase
        .from("customers")
        .insert({
          owner_id: user.value.id,
          name: draft.name,
          location: draft.location?.trim() || null,
          phone: draft.phone,
          cycle_days: draft.cycle_days,
          price: draft.price,
          last_delivered: new Date().toISOString(),
          balance_due: 0,
        })
        .select()
        .single();

      if (error) throw error;
      this.customers.push(data as Customer);
    },

    async markDelivered(id: string) {
      const supabase = useSupabaseClient();
      const customer = this.customers.find((c) => c.id === id);
      if (!customer) return;

      const updates = {
        last_delivered: new Date().toISOString(),
        balance_due: (customer.balance_due || 0) + (customer.price || 0),
      };

      const { error } = await supabase
        .from("customers")
        .update(updates)
        .eq("id", id);
      if (error) throw error;

      Object.assign(customer, updates);
    },

    async markPaid(id: string) {
      const supabase = useSupabaseClient();
      const customer = this.customers.find((c) => c.id === id);
      if (!customer) return;

      const { error } = await supabase
        .from("customers")
        .update({ balance_due: 0 })
        .eq("id", id);
      if (error) throw error;

      customer.balance_due = 0;
    },

    async removeCustomer(id: string) {
      const supabase = useSupabaseClient();
      const { error } = await supabase.from("customers").delete().eq("id", id);
      if (error) throw error;

      this.customers = this.customers.filter((c) => c.id !== id);
    },

    reset() {
      this.customers = [];
    },
  },
});
