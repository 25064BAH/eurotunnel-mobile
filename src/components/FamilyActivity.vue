<script setup>
import { ref } from 'vue';
import { useI18n } from '../services/crossingState';

const { t, currentLang } = useI18n();

const score = ref(0);
const currentQuestion = ref(0);
const gameOver = ref(false);
const showExplanation = ref(false);

const questions = [
  { q: { fr: "Combien de temps dure la traversée ?", en: "How long is the crossing?" }, options: { fr: ["20 min", "35 min", "50 min"], en: ["20 min", "35 min", "50 min"] }, a: 1, exp: { fr: "35 minutes exactement !", en: "Exactly 35 minutes!" } },
  { q: { fr: "Dans quel sens roule-t-on au Royaume-Uni ?", en: "Which side do they drive on in the UK?" }, options: { fr: ["À droite", "À gauche"], en: ["Right", "Left"] }, a: 1, exp: { fr: "À gauche (Keep Left) !", en: "On the left (Keep Left)!" } },
  { q: { fr: "Longueur du tunnel sous la Manche ?", en: "Length of the Channel Tunnel?" }, options: { fr: ["30 km", "50,45 km", "70 km"], en: ["30 km", "50.45 km", "70 km"] }, a: 1, exp: { fr: "50,45 km de pure ingénierie !", en: "50.45 km of pure engineering!" } }
];

const answer = (index) => {
  if (index === questions[currentQuestion.value].a) score.value += 10;
  showExplanation.value = true;
};

const next = () => {
  showExplanation.value = false;
  if (currentQuestion.value < questions.length - 1) currentQuestion.value++;
  else gameOver.value = true;
};

const reset = () => {
  score.value = 0; currentQuestion.value = 0; gameOver.value = false; showExplanation.value = false;
};
</script>

<template>
  <div class="bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 mt-6">
    <h2 class="text-lg font-bold text-slate-900 dark:text-white mb-4">{{ t('familyTitle') }}</h2>
    
    <div v-if="!gameOver">
      <p class="text-xs font-semibold text-cyan-600 mb-2">Question {{ currentQuestion + 1 }} / {{ questions.length }} · Score: {{ score }}</p>
      <p class="font-bold text-slate-800 dark:text-slate-100 mb-4">{{ questions[currentQuestion].q[currentLang] }}</p>
      
      <div class="space-y-2">
        <button 
          v-for="(opt, i) in questions[currentQuestion].options[currentLang]" 
          :key="i"
          @click="answer(i)"
          :disabled="showExplanation"
          class="w-full text-left px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-50"
          :class="showExplanation && i === questions[currentQuestion].a ? 'bg-emerald-100 border-emerald-500 text-emerald-900' : 'text-slate-700 dark:text-slate-300'"
        >
          {{ opt }}
        </button>
      </div>

      <div v-if="showExplanation" class="mt-4 p-3 bg-amber-50 dark:bg-amber-900/30 rounded-xl border border-amber-200 dark:border-amber-700">
        <p class="text-sm text-amber-800 dark:text-amber-200 font-medium">{{ questions[currentQuestion].exp[currentLang] }}</p>
        <button @click="next" class="mt-2 text-xs font-bold text-amber-900 dark:text-amber-100 underline">Suivant / Next</button>
      </div>
    </div>

    <div v-else class="text-center py-4">
      <p class="text-xl font-extrabold text-emerald-600 mb-2">🎉 Terminé !</p>
      <p class="text-slate-600 dark:text-slate-400 text-sm mb-4">Score final : {{ score }} points</p>
      <button @click="reset" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition">Rejouer / Play again</button>
    </div>
  </div>
</template>