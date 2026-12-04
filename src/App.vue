<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import BookingForm from "./components/BookingForm.vue";
import BookingList from "./components/BookingList.vue";
import FamilyActivity from "./components/FamilyActivity.vue";
import { getBookings, deleteBooking, getQueue, syncWithServer, fetchBookingsFromServer } from "./services/store";
import { useCrossing, useI18n } from "./services/crossingState";

const { t, currentLang, setLang } = useI18n();
const { isDarkMode, networkStatus, updateNetwork, progress, isSimulating } = useCrossing();

const activeTab = ref("reserver"); 
const bookings = ref([]);
const pendingCount = ref(0);

// Gestion de l'état du trajet (Aller ou Retour)
const tripType = ref("Calais -> Folkestone");

const totalSpent = computed(() => bookings.value.reduce((sum, item) => sum + (Number(item.price) || 0), 0));

async function refreshState() {
  bookings.value = await fetchBookingsFromServer();
  pendingCount.value = getQueue().length;
}

async function handleDelete(id) {
  try {
    bookings.value = await deleteBooking(id);
    refreshState();
  } catch (error) {
    console.error("Erreur de suppression", error);
  }
}

async function handleSyncClick() {
  bookings.value = await syncWithServer();
  refreshState();
}

function handleNetworkChange() {
  updateNetwork(navigator.onLine ? 'online' : 'offline');
  if (navigator.onLine) handleSyncClick();
}

onMounted(() => {
  refreshState();
  window.addEventListener("online", handleNetworkChange);
  window.addEventListener("offline", handleNetworkChange);
});

onUnmounted(() => {
  window.removeEventListener("online", handleNetworkChange);
  window.removeEventListener("offline", handleNetworkChange);
});
</script>

<template>
  <div :class="[isDarkMode ? 'dark bg-slate-900 text-white' : 'bg-slate-50 text-slate-900']" class="min-h-screen pb-8 transition-colors duration-700 font-sans">
    
    <!-- Header Bleu Nuit -->
    <header class="sticky top-0 z-30 bg-[#00133A] text-white shadow-md">
      <div class="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
        
        <!-- Logo & Titre -->
        <div class="flex items-center gap-2">
          <div class="bg-blue-500 p-1.5 rounded-lg">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
          </div>
          <h1 class="font-bold text-lg tracking-tight">Traversée Shuttle</h1>
        </div>

        <!-- Navigation (Onglets) -->
        <nav class="hidden md:flex space-x-1 bg-white/10 rounded-full p-1">
          <button @click="activeTab = 'reserver'" :class="activeTab === 'reserver' ? 'bg-blue-500 text-white shadow-sm' : 'text-blue-200 hover:text-white'" class="px-5 py-1.5 rounded-full text-sm font-semibold transition">Réserver</button>
          <button @click="activeTab = 'jeux'" :class="activeTab === 'jeux' ? 'bg-blue-500 text-white shadow-sm' : 'text-blue-200 hover:text-white'" class="px-5 py-1.5 rounded-full text-sm font-semibold transition">Jeux</button>
        </nav>

        <!-- Statut & Langue -->
        <div class="flex items-center gap-3 text-xs">
          <span class="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold bg-emerald-500/20 text-emerald-300">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            {{ networkStatus === 'online' ? 'En ligne' : 'Hors ligne' }}
          </span>
          
          <button @click="setLang(currentLang === 'fr' ? 'en' : 'fr')" class="px-3 py-1.5 rounded-md border border-blue-400/30 font-bold hover:bg-blue-800 transition">
            {{ currentLang.toUpperCase() }}
          </button>
        </div>
      </div>

      <!-- Barre de progression traversée -->
      <div v-if="isSimulating || networkStatus === 'offline'" class="max-w-5xl mx-auto px-4 pb-3 flex items-center gap-3 text-xs text-blue-200">
        <span class="font-semibold text-white whitespace-nowrap">En mer</span>
        <div class="relative flex-1 h-1.5 bg-blue-900 rounded-full">
          <div class="absolute top-0 left-0 h-full bg-cyan-400 rounded-full transition-all duration-1000" :style="{ width: progress + '%' }"></div>
          <div class="absolute -top-1.5 w-4 h-4 bg-white rounded-full border-2 border-cyan-400 shadow-sm transition-all duration-1000 flex items-center justify-center" :style="{ left: `calc(${progress}% - 8px)` }">
            <svg class="w-2.5 h-2.5 text-blue-900" fill="currentColor" viewBox="0 0 20 20"><path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/><path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H14a1 1 0 001-1V8l-4-4H3z"/></svg>
          </div>
        </div>
        <span class="whitespace-nowrap">00:{{ Math.floor(progress).toString().padStart(2, '0') }} / 35:00 · reste {{ Math.max(0, 35 - Math.floor((progress / 100) * 35)) }} min</span>
      </div>
    </header>

    <!-- Contenu principal -->
    <main class="max-w-5xl mx-auto p-4 mt-6 space-y-6">
      
      <!-- Vue Réservation -->
      <div v-if="activeTab === 'reserver'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Colonne de gauche (Formulaire) -->
        <div class="lg:col-span-2 space-y-4">
          
          <!-- Cartes de sélection du trajet -->
          <div class="space-y-3">
            <p class="text-sm font-semibold text-slate-500 flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
              Sens de la traversée
            </p>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <!-- Carte Calais -> Folkestone -->
              <div @click="tripType = 'Calais -> Folkestone'" class="cursor-pointer rounded-xl border-2 p-4 transition-all" :class="tripType === 'Calais -> Folkestone' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-sm' : 'border-slate-200 dark:border-slate-700 hover:border-blue-300'">
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center gap-2">
                    <span class="text-xl">🇫🇷</span>
                    <div>
                      <div class="font-bold text-slate-900 dark:text-white">Calais</div>
                      <div class="text-[11px] text-slate-500">Terminal de Coquelles</div>
                    </div>
                  </div>
                  <div class="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300">
                    →
                  </div>
                  <div class="flex items-center gap-2 text-right">
                    <div>
                      <div class="font-bold text-slate-900 dark:text-white">Folkestone</div>
                      <div class="text-[11px] text-slate-500">Terminal de Cheriton</div>
                    </div>
                    <span class="text-xl">🇬🇧</span>
                  </div>
                </div>
                <div class="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1 mt-3 pt-3 border-t border-blue-100 dark:border-blue-900/50">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  Traversée directe · 35 min
                </div>
              </div>

              <!-- Carte Folkestone -> Calais -->
              <div @click="tripType = 'Folkestone -> Calais'" class="cursor-pointer rounded-xl border-2 p-4 transition-all" :class="tripType === 'Folkestone -> Calais' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-sm' : 'border-slate-200 dark:border-slate-700 hover:border-blue-300'">
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center gap-2">
                    <span class="text-xl">🇬🇧</span>
                    <div>
                      <div class="font-bold text-slate-900 dark:text-white">Folkestone</div>
                      <div class="text-[11px] text-slate-500">Terminal de Cheriton</div>
                    </div>
                  </div>
                  <div class="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300">
                    →
                  </div>
                  <div class="flex items-center gap-2 text-right">
                    <div>
                      <div class="font-bold text-slate-900 dark:text-white">Calais</div>
                      <div class="text-[11px] text-slate-500">Terminal de Coquelles</div>
                    </div>
                    <span class="text-xl">🇫🇷</span>
                  </div>
                </div>
                <div class="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1 mt-3 pt-3 border-t border-blue-100 dark:border-blue-900/50">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  Traversée directe · 35 min
                </div>
              </div>
            </div>

            <div class="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 text-xs p-3 rounded-lg flex items-start gap-2">
              <svg class="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <p>LeShuttle relie uniquement les terminaux de Calais (Coquelles) et de Folkestone (Cheriton). Vous partez de Paris, Lille ou Bruxelles ? Rejoignez Calais par la route. Vous allez à Londres ? La route continue après Folkestone.</p>
            </div>
          </div>

          <!-- Formulaire (Passé en prop pour le trajet) -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
            <BookingForm :trip-type="tripType" @created="refreshState" />
          </div>

        </div>

        <!-- Colonne de droite (Mes billets) -->
        <div class="space-y-4">
          <button v-if="pendingCount" @click="handleSyncClick" class="w-full py-2.5 bg-amber-400 text-slate-900 font-bold rounded-xl shadow-sm hover:bg-amber-300 transition flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            Synchroniser ({{ pendingCount }})
          </button>
          <BookingList :bookings="bookings" @remove="handleDelete" />
        </div>
      </div>

      <!-- Vue Jeux -->
      <div v-if="activeTab === 'jeux'">
        <FamilyActivity />
      </div>

    </main>
  </div>
</template>