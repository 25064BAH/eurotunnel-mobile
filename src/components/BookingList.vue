<script setup>
import { ref, computed } from "vue";
import { useI18n } from "../services/crossingState"; // Pour la traduction FR/EN

const props = defineProps({
  bookings: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(["remove"]);
const filter = ref("all");

const { t } = useI18n();

const filteredBookings = computed(() => {
  if (filter.value === "pending") return props.bookings.filter((b) => !b.synced);
  if (filter.value === "synced") return props.bookings.filter((b) => b.synced);
  return props.bookings;
});
</script>

<template>
  <section class="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-700 p-5 space-y-3.5 transition-colors">
    <div class="flex items-center justify-between gap-2 flex-wrap">
      <div class="flex items-center gap-2">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">{{ t('tickets') || 'Mes billets' }}</h2>
        <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
          {{ bookings.length }}
        </span>
      </div>

      <div class="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl text-[11px] font-semibold">
        <button
          type="button"
          @click="filter = 'all'"
          class="px-2.5 py-1 rounded-lg transition"
          :class="filter === 'all' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-600 dark:text-slate-400'"
        >
          {{ t('all') || 'Tous' }}
        </button>
        <button
          type="button"
          @click="filter = 'pending'"
          class="px-2.5 py-1 rounded-lg transition"
          :class="filter === 'pending' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-600 dark:text-slate-400'"
        >
          {{ t('pending') || 'En attente' }}
        </button>
        <button
          type="button"
          @click="filter = 'synced'"
          class="px-2.5 py-1 rounded-lg transition"
          :class="filter === 'synced' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-600 dark:text-slate-400'"
        >
          {{ t('synced') || 'Sync' }}
        </button>
      </div>
    </div>

    <p v-if="!filteredBookings.length" class="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
      Aucun billet dans cette catégorie.
    </p>

    <ul v-else class="space-y-3">
      <li
        v-for="item in filteredBookings"
        :key="item._id || item.id"
        class="rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 bg-slate-50/60 dark:bg-slate-900/50 space-y-2 transition-colors"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-mono text-xs font-bold text-blue-900 dark:text-blue-300 bg-blue-100/70 dark:bg-blue-900/50 px-2 py-0.5 rounded-md">
                {{ item.reference || "ET-BILLET" }}
              </span>
              <span
                class="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                :class="
                  item.synced
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300'
                "
              >
                {{ item.synced ? "Synchronisé" : "En attente" }}
              </span>
              <span
                v-if="item.flexiplus"
                class="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300"
              >
                Flexiplus
              </span>
            </div>
            <p class="font-bold text-sm text-slate-900 dark:text-white mt-1.5">{{ item.route }}</p>
          </div>

          <span class="font-extrabold text-sm text-slate-900 dark:text-white shrink-0">
            {{ item.price ?? 135 }} €
          </span>
        </div>

        <div class="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-700">
          <span>
            {{ item.departureDate }} · <strong>{{ item.departureTime || "09:30" }}</strong> ·
            {{ item.vehicleType }} · {{ item.passengers }} pass.
          </span>

          <button
            type="button"
            @click="emit('remove', item._id || item.id)"
            class="font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/30 transition"
          >
            {{ t('cancel') || 'Annuler' }}
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>