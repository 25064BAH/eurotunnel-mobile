<script setup>
import { ref, computed } from "vue";
import { addBooking, calculateFare } from "../services/store";

const emit = defineEmits(["created"]);

const route = ref("Calais -> Folkestone");
const departureDate = ref(new Date().toISOString().split("T")[0]);
const departureTime = ref("09:30");
const vehicleType = ref("Voiture");
const passengers = ref(2);
const flexiplus = ref(false);
const errorMsg = ref("");

const slots = ["07:00", "08:30", "09:30", "11:00", "14:00", "17:30", "20:00"];

const estimatedPrice = computed(() =>
  calculateFare({
    vehicleType: vehicleType.value,
    passengers: passengers.value,
    flexiplus: flexiplus.value,
  })
);

async function submitBooking() {
  errorMsg.value = "";
  if (!departureDate.value) {
    errorMsg.value = "Veuillez choisir une date de départ.";
    return;
  }

  try {
    await addBooking({
      route: route.value,
      departureDate: departureDate.value,
      departureTime: departureTime.value,
      vehicleType: vehicleType.value,
      passengers: Number(passengers.value),
      flexiplus: flexiplus.value,
    });

    flexiplus.value = false;
    emit("created");
  } catch (err) {
    // Affiche l'erreur renvoyée par le serveur (ex: date passée)
    errorMsg.value = err.message || "Une erreur est survenue.";
  }
}
</script>

<template>
  <form
    @submit.prevent="submitBooking"
    class="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-700 p-5 space-y-4 transition-colors"
  >
    <div class="flex items-center justify-between">
      <div>
        <span class="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
          Traversée 35 min
        </span>
        <h2 class="text-lg font-bold text-slate-900">Nouvelle réservation</h2>
      </div>
      <div class="text-right">
        <span class="block text-[11px] text-slate-500">Tarif estimé</span>
        <span class="text-xl font-extrabold text-blue-950">{{ estimatedPrice }} €</span>
      </div>
    </div>

    <div>
      <label class="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
        Trajet
      </label>
      <div class="grid grid-cols-2 gap-2">
        <button
          type="button"
          v-for="item in ['Calais -> Folkestone', 'Folkestone -> Calais']"
          :key="item"
          @click="route = item"
          class="py-2.5 px-3 rounded-2xl text-xs font-semibold border text-center transition"
          :class="
            route === item
              ? 'bg-blue-950 text-white border-blue-950 shadow-xs'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
          "
        >
          {{ item }}
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label class="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
          Date de départ
        </label>
        <input
          type="date"
          v-model="departureDate"
          class="w-full rounded-2xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
          Passagers (1 - 9)
        </label>
        <div class="flex items-center justify-between rounded-2xl border border-slate-300 bg-slate-50/50 px-2 py-1.5">
          <button
            type="button"
            @click="passengers = Math.max(1, Number(passengers) - 1)"
            class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100"
          >
            -
          </button>
          <span class="text-sm font-bold text-slate-900">{{ passengers }}</span>
          <button
            type="button"
            @click="passengers = Math.min(9, Number(passengers) + 1)"
            class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100"
          >
            +
          </button>
        </div>
      </div>
    </div>

    <div>
      <label class="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
        Créneau horaire
      </label>
      <div class="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          v-for="slot in slots"
          :key="slot"
          @click="departureTime = slot"
          class="px-3.5 py-2 rounded-xl text-xs font-semibold border shrink-0 transition"
          :class="
            departureTime === slot
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          "
        >
          {{ slot }}
        </button>
      </div>
    </div>

    <div>
      <label class="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
        Véhicule
      </label>
      <div class="grid grid-cols-3 gap-2">
        <button
          type="button"
          v-for="type in ['Voiture', 'Moto', 'Camping-car']"
          :key="type"
          @click="vehicleType = type"
          class="py-2.5 px-2 rounded-2xl text-xs font-semibold border transition"
          :class="
            vehicleType === type
              ? 'bg-blue-950 text-white border-blue-950'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
          "
        >
          {{ type }}
        </button>
      </div>
    </div>

    <label
      class="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 cursor-pointer"
    >
      <div>
        <span class="block text-sm font-semibold text-slate-800">Option Flexiplus (+45 €)</span>
        <span class="block text-xs text-slate-500">Embarquement prioritaire et modification libre</span>
      </div>
      <input type="checkbox" v-model="flexiplus" class="w-4 h-4 accent-blue-600 rounded" />
    </label>

    <p v-if="errorMsg" class="text-xs text-rose-600 font-semibold">{{ errorMsg }}</p>

    <button
      type="submit"
      class="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm shadow-sm transition"
    >
      Confirmer la réservation · {{ estimatedPrice }} €
    </button>
  </form>
</template>