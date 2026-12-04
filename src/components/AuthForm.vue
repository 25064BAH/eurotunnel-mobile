<script setup>
import { ref } from 'vue';
import { API_BASE_URL, setToken } from '../services/client';

const isLogin = ref(true);
const email = ref('');
const password = ref('');
const name = ref('');
const error = ref('');
const emit = defineEmits(['authenticated']);

async function submit() {
  error.value = '';
  const endpoint = isLogin.value ? '/auth/login' : '/auth/register';
  const body = isLogin.value ? { email: email.value, password: password.value } : { name: name.value, email: email.value, password: password.value };

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erreur');
    
    setToken(data.token); // On sauvegarde le JWT
    emit('authenticated'); // On prévient App.vue
  } catch (err) {
    error.value = err.message;
  }
}
</script>

<template>
  <div class="max-w-md mx-auto mt-20 p-6 bg-white rounded-3xl shadow-lg border border-slate-200">
    <h2 class="text-2xl font-bold mb-6 text-center">{{ isLogin ? 'Connexion' : 'Inscription' }}</h2>
    <form @submit.prevent="submit" class="space-y-4">
      <div v-if="!isLogin">
        <label class="block text-sm font-semibold mb-1">Nom</label>
        <input v-model="name" type="text" required class="w-full p-2 border rounded-xl" />
      </div>
      <div>
        <label class="block text-sm font-semibold mb-1">Email</label>
        <input v-model="email" type="email" required class="w-full p-2 border rounded-xl" />
      </div>
      <div>
        <label class="block text-sm font-semibold mb-1">Mot de passe</label>
        <input v-model="password" type="password" required class="w-full p-2 border rounded-xl" />
      </div>
      <p v-if="error" class="text-rose-600 text-sm">{{ error }}</p>
      <button type="submit" class="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700">
        {{ isLogin ? 'Se connecter' : "S'inscrire" }}
      </button>
    </form>
    <p class="text-center mt-4 text-sm text-slate-600 cursor-pointer" @click="isLogin = !isLogin">
      {{ isLogin ? "Pas de compte ? S'inscrire" : "Déjà un compte ? Se connecter" }}
    </p>
  </div>
</template>