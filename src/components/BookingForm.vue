<script setup>
import { ref, computed } from "vue";
import { addBooking } from "../services/store";
import { useI18n } from "../services/crossingState";

const props = defineProps({
  tripType: {
    type: String,
    default: "Calais -> Folkestone"
  }
});

const emit = defineEmits(["created"]);
const { t } = useI18n();

const departureDate = ref(new Date().toISOString().split("T")[0]);
const departureTime = ref("10:30");
const vehicleType = ref("Voiture");
const passengers = ref(2);
const flexiplus = ref(false);
const errorMsg = ref("");
const isSubmitting = ref(false);

const slots = ["07:00", "08:30", "09:30", "11:00", "14:00", "17:30", "20:00"];

async function submitBooking() {
  errorMsg.value = "";
  if (!departureDate.value) {
    errorMsg.value = "Veuillez choisir une date de départ.";
    return;
  }

  // Validation côté client (le serveur revalidera)
  const today = new Date();
  today.setHours(0,0,0,0);
  if (new Date(departureDate.value) < today) {
    errorMsg.value = "Ce départ est déjà passé.";
    return;
  }

  isSubmitting.value = true;
  try {
    await addBooking({
      route: props.tripType,
      departureDate: departureDate.value,
      departureTime: departureTime.value,
      vehicleType: vehicleType.value,
      passengers: Number(passengers.value),
      flexiplus: flexiplus.value,
    });

    flexiplus.value = false;
    emit("created");
  } catch (err) {
    errorMsg.value = err.message || "Une erreur est survenue.";
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <form @submit.prevent="submitBooking" class="space-y-6">
    
    <h2 class="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
      <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
      Détails du voyage
    </h2>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <!-- Date -->
      <div>
        <label class="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
          Date de l'aller
        </label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          </div>
          <input
            type="date"
            v-model="departureDate"
            class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      <!-- Heure -->
      <div>
        <label class="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1">
          Heure de l'aller
        </label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <select
            v-model="departureTime"
            class="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none transition-colors"
          >
            <option v-for="slot in slots" :key="slot" :value="slot">{{ slot }}</option>
          </select>
          <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <!-- Passagers -->
      <div>
        <label class="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Passagers</label>
        <div class="relative flex items-center">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
          </div>
          <input
            type="number"
            v-model="passengers"
            min="1" max="9"
            class="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      <!-- Véhicule -->
      <div>
        <label class="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Véhicule</label>
        <div class="relative flex items-center">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
          </div>
          <select
            v-model="vehicleType"
            class="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none transition-colors"
          >
            <option value="Voiture">Voiture</option>
            <option value="Moto">Moto</option>
            <option value="Camping-car">Camping-car</option>
          </select>
          <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Option Flexiplus -->
    <label class="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
      <input type="checkbox" v-model="flexiplus" class="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500" />
      <div>
        <span class="block text-sm font-bold text-slate-900 dark:text-white">Option Flexiplus (+45 €)</span>
        <span class="block text-xs text-slate-500">Embarquement prioritaire et modification libre</span>
      </div>
    </label>

    <p v-if="errorMsg" class="text-sm text-rose-600 dark:text-rose-400 font-semibold bg-rose-50 dark:bg-rose-900/20 p-3 rounded-xl border border-rose-200 dark:border-rose-900/50 flex items-center gap-2">
      <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      {{ errorMsg }}
    </p>

    <button
      type="submit"
      :disabled="isSubmitting"
      class="w-full py-3.5 rounded-xl bg-[#00133A] hover:bg-blue-900 text-white font-bold text-sm shadow-md transition-all disabled:opacity-70 flex items-center justify-center gap-2"
    >
      <svg v-if="isSubmitting" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
      Confirmer la réservation
    </button>
  </form>
</template>