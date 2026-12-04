<script setup>
import { useCrossing, useI18n } from '../services/crossingState';

const { t } = useI18n();
const { 
  isSimulating, progress, timeLeft, startSimulation, stopSimulation,
  triggerTurbulence, triggerUkBorder, triggerFrBorder, triggerDarkTunnel
} = useCrossing();
</script>

<template>
  <div class="bg-slate-800 text-white rounded-2xl p-4 shadow-lg space-y-4 mb-6">
    <div class="flex items-center justify-between">
      <h3 class="font-bold text-sm tracking-wide text-cyan-400">MODE DÉMO JURY</h3>
      <span class="text-xs font-mono bg-slate-900 px-2 py-1 rounded">{{ timeLeft }} min</span>
    </div>

    <div class="relative w-full h-2 bg-slate-700 rounded-full overflow-hidden">
      <div class="absolute top-0 left-0 h-full bg-cyan-400 transition-all duration-1000" :style="{ width: progress + '%' }"></div>
    </div>
    <div class="flex justify-between text-[10px] text-slate-400 uppercase font-semibold">
      <span>Calais 🇫🇷</span>
      <span>Folkestone 🇬🇧</span>
    </div>

    <div class="grid grid-cols-2 gap-2">
      <button 
        v-if="!isSimulating" 
        @click="startSimulation"
        class="col-span-2 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-bold text-sm transition"
      >
        {{ t('startSimulation') }}
      </button>
      <button 
        v-else 
        @click="stopSimulation"
        class="col-span-2 py-2 bg-rose-600 hover:bg-rose-500 rounded-xl font-bold text-sm transition"
      >
        {{ t('stopSimulation') }}
      </button>

      <button @click="triggerTurbulence" class="py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs">🌊 Turbulence</button>
      <button @click="triggerDarkTunnel" class="py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs">🌑 Tunnel Sombre</button>
      <button @click="triggerUkBorder" class="py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs">🇬🇧 UK Border</button>
      <button @click="triggerFrBorder" class="py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs">🇫🇷 FR Border</button>
    </div>
  </div>
</template>