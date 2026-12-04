<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import BookingForm from "./components/BookingForm.vue";
import BookingList from "./components/BookingList.vue";
import FamilyActivity from "./components/FamilyActivity.vue";
import { getBookings, deleteBooking, getQueue, syncWithServer, fetchBookingsFromServer } from "./services/store";
import { useCrossing, useI18n } from "./services/crossingState";

const { t, currentLang, setLang } = useI18n();
const { isDarkMode, networkStatus, toast, updateNetwork, progress, isSimulating } = useCrossing();

// Gestion des onglets (Accueil, Réserver, Jeux, Aide)
const activeTab = ref("reserver"); 

const bookings = ref([]);
const pendingCount = ref(0);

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
  <div :class="[isDarkMode ? 'dark bg-slate-900 text-white' : 'bg-slate-50 text-slate-900']" class="min-h-screen pb-8 transition-colors duration-700">
    
    <!-- Header Bleu Nuit -->
    <header class="sticky top-0 z-30 bg-[#001A4D] text-white shadow-md">
      <div class="max-w-4xl mx-auto flex items-center justify-between px-4 py-3">
        
        <!-- Logo & Titre -->
        <div class="flex items-center gap-2">
          <div class="bg-blue-500 p-1.5 rounded-lg">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
          </div>
          <h1 class="font-bold text-lg tracking-tight">Traversée Shuttle</h1>
        </div>

        <!-- Navigation -->
        <nav class="hidden md:flex space-x-2 bg-white/10 rounded-full p-1">
          <button @click="activeTab = 'reserver'" :class="activeTab === 'reserver' ? 'bg-blue-500 text-white' : 'text-blue-200 hover:text-white'" class="px-4 py-1.5 rounded-full text-sm font-semibold transition">Réserver</button>
          <button @click="activeTab = 'jeux'" :class="activeTab === 'jeux' ? 'bg-blue-500 text-white' : 'text-blue-200 hover:text-white'" class="px-4 py-1.5 rounded-full text-sm font-semibold transition">Jeux</button>
        </nav>

        <!-- Statut & Langue -->
        <div class="flex items-center gap-3 text-xs">
          <span class="flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold bg-emerald-500/20 text-emerald-300">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            {{ networkStatus === 'online' ? 'En ligne' : 'Hors ligne' }}
          </span>
          
          <button @click="setLang(currentLang === 'fr' ? 'en' : 'fr')" class="px-2.5 py-1 rounded-md border border-blue-400/30 font-bold hover:bg-blue-800 transition">
            {{ currentLang.toUpperCase() }}
          </button>
        </div>
      </div>

      <!-- Barre de progression traversée (Uniquement si on est en mode "En mer") -->
      <div v-if="isSimulating" class="max-w-4xl mx-auto px-4 pb-3 flex items-center gap-3 text-xs text-blue-200">
        <span class="font-semibold text-white">En mer</span>
        <div class="flex-1 h-1.5 bg-blue-900 rounded-full overflow-hidden">
          <div class="h-full bg-cyan-400 transition-all duration-1000" :style="{ width: progress + '%' }"></div>
        </div>
        <span>00:{{ Math.floor(progress).toString().padStart(2, '0') }} / 35:00</span>
      </div>
    </header>

    <!-- Contenu principal -->
    <main class="max-w-4xl mx-auto p-4 mt-4 space-y-6">
      
      <!-- Vue Réservation -->
      <div v-if="activeTab === 'reserver'" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <!-- Formulaire (Occupe 2 colonnes sur grand écran) -->
        <div class="md:col-span-2 space-y-4">
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
            <h2 class="text-xl font-bold mb-4">Sens de la traversée</h2>
            <!-- Ici, vous pouvez ajouter un sélecteur Aller/Retour visuel -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              <div class="border-2 border-blue-500 bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 flex items-center justify-between cursor-pointer">
                <div class="flex items-center gap-2 font-bold text-blue-900 dark:text-blue-100">
                  🇫🇷 Calais <span class="text-slate-400">→</span> 🇬🇧 Folkestone
                </div>
              </div>
              <div class="border border-slate-200 dark:border-slate-700 rounded-xl p-3 flex items-center justify-between cursor-pointer opacity-60 hover:opacity-100 transition">
                <div class="flex items-center gap-2 font-bold text-slate-600 dark:text-slate-400">
                  🇬🇧 Folkestone <span class="text-slate-400">→</span> 🇫🇷 Calais
                </div>
              </div>
            </div>

            <BookingForm @created="refreshState" />
          </div>
        </div>

        <!-- Liste des réservations (Occupe 1 colonne) -->
        <div class="space-y-4">
          <button v-if="pendingCount" @click="handleSyncClick" class="w-full py-2 bg-amber-400 text-slate-900 font-bold rounded-xl shadow-sm hover:bg-amber-300 transition">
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

<style>
/* Styles globaux ou animations si besoin */
</style>