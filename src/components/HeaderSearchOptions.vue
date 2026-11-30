<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

defineProps<{ mode: 'advanced' | 'preferences' }>()
const emit = defineEmits<{ back: []; done: [] }>()
const router = useRouter()
const categories = ['Projects', 'Targets', 'Affiliate Programs', 'Referrals', 'Users']
const savedKey = 'good.header.search-preferences'
function readPreferences(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(savedKey) ?? 'null')
    if (Array.isArray(saved)) return categories.filter(name => saved.includes(name))
  } catch { /* The menu also works without local storage. */ }
  return ['Projects', 'Targets', 'Referrals']
}
const preferences = ref(readPreferences())
function savePreferences() {
  try { localStorage.setItem(savedKey, JSON.stringify(preferences.value)) } catch { /* Keep the menu usable. */ }
  emit('back')
}
function advancedSearch() {
  emit('done')
  void router.push({ path: '/', query: { page: 'utilities/search/horizontal' } })
}
</script>
<template>
  <form v-if="mode === 'preferences'" class="header-search-options" @submit.prevent="savePreferences">
    <h3>Search Preferences</h3>
    <label v-for="name in categories" :key="name" class="search-preference">
      {{ name }} <input v-model="preferences" type="checkbox" :value="name" />
    </label>
    <footer><button type="button" @click="emit('back')">Cancel</button><button class="primary-btn">Save Changes</button></footer>
  </form>
  <form v-else class="header-search-options" @submit.prevent="advancedSearch">
    <h3>Advanced Search</h3>
    <input type="search" aria-label="Contains the word" placeholder="Contains the word" />
    <fieldset aria-label="Search scope"><label v-for="(scope, i) in ['All','Users','Orders','Projects']" :key="scope"><input type="radio" name="scope" :checked="i===0" /> {{ scope }}</label></fieldset>
    <input aria-label="Assigned to" placeholder="Assigned to" />
    <input aria-label="Collaborators" placeholder="Collaborators" />
    <fieldset aria-label="Attachments"><label><input type="radio" name="attachment" checked /> Has attachment</label><label><input type="radio" name="attachment" /> Any</label></fieldset>
    <div class="search-period"><select aria-label="Date range"><option>Within the next</option><option>Within the last</option><option>Between</option><option>On</option></select>
      <input type="number" aria-label="Length" min="1" placeholder="Length" />
      <select aria-label="Time unit"><option>Days</option><option>Weeks</option><option>Months</option><option>Years</option></select></div>
    <footer><button type="button" @click="emit('back')">Cancel</button><button class="primary-btn">Search</button></footer>
  </form>
</template>
<style scoped>
.header-search-options { display: grid; gap: 1rem; padding: .75rem; }
.header-search-options h3 { font-size: 1.25rem; }
.header-search-options :is(input,select):not([type=checkbox],[type=radio]) { width: 100%; min-width: 0; background: var(--soft); border: 1px solid transparent; border-radius: .65rem; padding: .75rem; }
.header-search-options fieldset { display: flex; flex-wrap: wrap; gap: .6rem; border: 0; padding: 0; margin: 0; }
.header-search-options :is([type=checkbox],[type=radio]) { accent-color: var(--primary); }
.search-preference { display: flex; justify-content: space-between; align-items: center; padding-block: .35rem; }
.search-period { display: grid; gap: .4rem; grid-template-columns: 1.4fr .85fr 1fr; }
.header-search-options footer { display: flex; justify-content: flex-end; gap: .5rem; }
.header-search-options footer button { width: auto; padding: .65rem 1rem; }
</style>
