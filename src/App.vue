<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import BookingForm from "./components/BookingForm.vue";
import BookingList from "./components/BookingList.vue";
import { getBookings, deleteBooking, getQueue, syncWithServer, fetchBookingsFromServer } from "./services/store";
import { useCrossing, useI18n } from "./services/crossingState";

const { t } = useI18n();
const { isDarkMode, networkStatus, toast, updateNetwork } = useCrossing();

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
  if (navigator.onLine) {
    handleSyncClick();
  }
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
  <div :class="[isDarkMode ? 'dark bg-slate-900 text-white' : 'bg-slate-100 text-slate-900']" class="min-h-screen pb-8 transition-colors duration-700">
    
    <!-- Header -->
    <header class="sticky top-0 z-20 bg-blue-950 text-white px-4 py-3.5 flex items-center justify-between shadow-sm">
      <div>
        <h1 class="font-bold text-base tracking-tight">{{ t('appTitle') }}</h1>
        <p class="text-[11px] text-blue-200">{{ t('totalTickets') }} : {{ totalSpent }} €</p>
      </div>
      <div class="flex items-center gap-2 text-xs">
        <span class="px-2.5 py-1 rounded-full font-semibold bg-emerald-500/20 text-emerald-200" v-if="networkStatus === 'online'">🟢 En ligne</span>
        <span class="px-2.5 py-1 rounded-full font-semibold bg-rose-500/20 text-rose-200" v-else>🔴 Hors ligne</span>
        
        <button v-if="pendingCount" @click="handleSyncClick" class="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 font-bold">
          Sync ({{ pendingCount }})
        </button>
      </div>
    </header>

    <!-- Contenu principal -->
    <main class="max-w-xl mx-auto p-4 space-y-4">
      <BookingForm @created="refreshState" />
      <BookingList :bookings="bookings" @remove="handleDelete" />
    </main>
  </div>
</template>

<style>
/* ... Gardez vos styles d'animation ... */
</style>