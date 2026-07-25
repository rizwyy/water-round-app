import { defineStore } from 'pinia'
import type { Profile, BusinessTypeId } from '~/types'

export const useProfileStore = defineStore('profile', {
  state: () => ({
    profile: null as Profile | null,
    loading: false,
    loaded: false
  }),

  actions: {
    async fetchProfile() {
      const supabase = useSupabaseClient()
      const user = useSupabaseUser()
      if (!user.value) return

      this.loading = true
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.value.id)
        .maybeSingle()

      this.profile = (data as Profile | null)
      this.loading = false
      this.loaded = true
    },

    async saveProfile(businessName: string, businessType: BusinessTypeId) {
      const supabase = useSupabaseClient()
      const user = useSupabaseUser()
      if (!user.value) return

      const { data, error } = await supabase
        .from('profiles')
        .upsert({
          id: user.value.id,
          business_name: businessName,
          business_type: businessType
        })
        .select()
        .single()

      if (error) throw error
      this.profile = data as Profile
    },

    reset() {
      this.profile = null
      this.loaded = false
    }
  }
})
