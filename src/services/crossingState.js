import { ref } from 'vue';

// --- SYSTÈME DE TRADUCTION (i18n) ---
const currentLang = ref('fr');

const messages = {
  fr: {
    appTitle: "Eurotunnel Mobile",
    totalTickets: "Total billets",
    online: "En ligne",
    degraded: "Connexion dégradée",
    offline: "Sous la Manche",
    syncNow: "Sync",
    turbulenceMsg: "🌊 Légers remous sous la Manche — Votre navette maintient le cap à 140 km/h",
    darkTunnelMsg: "🌑 Entrée dans le Tunnel sous la Manche — Mode sombre activé.",
    ukBorderMsg: "🇬🇧 UK Border Control — Interface switched to English.",
    frBorderMsg: "🇫🇷 Arrivée côté français — Retour de l'interface en français.",
    startSimulation: "Simuler la traversée",
    stopSimulation: "Arrêter la simulation",
    familyTitle: "LeShuttle Family Challenge",
    // ... Ajoutez d'autres clés si besoin
  },
  en: {
    appTitle: "Eurotunnel Mobile",
    totalTickets: "Total tickets",
    online: "Online",
    degraded: "Degraded connection",
    offline: "Under the Channel",
    syncNow: "Sync",
    turbulenceMsg: "🌊 Slight turbulence under the Channel — Your shuttle is maintaining 140 km/h",
    darkTunnelMsg: "🌑 Entering the Channel Tunnel — Dark mode activated.",
    ukBorderMsg: "🇬🇧 UK Border Control — Interface switched to English.",
    frBorderMsg: "🇫🇷 Arrived in France — Interface switched back to French.",
    startSimulation: "Simulate crossing",
    stopSimulation: "Stop simulation",
    familyTitle: "LeShuttle Family Challenge",
  }
};

export function useI18n() {
  const t = (key) => messages[currentLang.value][key] || key;
  const setLang = (lang) => { currentLang.value = lang; };
  return { currentLang, t, setLang };
}

// --- ÉTAT DE LA TRAVERSÉE (useCrossing) ---
const isTunnelMode = ref(false);
const isSimulating = ref(false);
const networkStatus = ref(navigator.onLine ? 'online' : 'offline');
const currentEvent = ref(null);
const progress = ref(0);
const timeLeft = ref(35);
const isDarkMode = ref(false);
const toast = ref({ show: false, message: '', type: 'info' });

export function useCrossing() {
  const { setLang, t } = useI18n();

  const showToast = (message) => {
    toast.value = { show: true, message };
    setTimeout(() => { toast.value.show = false; }, 4000);
  };

  const updateNetwork = (status) => {
    networkStatus.value = status;
    if (status === 'offline') {
      isTunnelMode.value = true;
      showToast(t('darkTunnelMsg'));
      isDarkMode.value = true;
    } else if (status === 'online') {
      isTunnelMode.value = false;
      isDarkMode.value = false;
      setLang('fr');
    }
  };

  const triggerTurbulence = () => {
    currentEvent.value = 'turbulence';
    document.body.classList.add('tunnel-shake');
    showToast(t('turbulenceMsg'));
    setTimeout(() => { document.body.classList.remove('tunnel-shake'); }, 3000);
  };

  const triggerUkBorder = () => {
    currentEvent.value = 'uk-border';
    setLang('en');
    showToast(t('ukBorderMsg'));
  };

  const triggerFrBorder = () => {
    currentEvent.value = 'fr-border';
    setLang('fr');
    showToast(t('frBorderMsg'));
  };

  const triggerDarkTunnel = () => {
    currentEvent.value = 'dark-tunnel';
    isDarkMode.value = true;
    showToast(t('darkTunnelMsg'));
  };

  let intervalId = null;

  const startSimulation = () => {
    if (isSimulating.value) return;
    isSimulating.value = true;
    progress.value = 0;
    timeLeft.value = 35;
    updateNetwork('offline');

    setTimeout(() => { if (isSimulating.value) triggerTurbulence(); }, 15000);
    setTimeout(() => { if (isSimulating.value) triggerDarkTunnel(); }, 30000);
    setTimeout(() => { if (isSimulating.value) triggerUkBorder(); }, 45000);

    intervalId = setInterval(() => {
      progress.value += 1.5;
      timeLeft.value = Math.max(0, 35 - Math.floor((progress.value / 100) * 35));
      
      if (progress.value >= 100) {
        stopSimulation();
        triggerFrBorder();
        updateNetwork('online');
      }
    }, 1000);
  };

  const stopSimulation = () => {
    isSimulating.value = false;
    clearInterval(intervalId);
    progress.value = 0;
    timeLeft.value = 35;
    updateNetwork('online');
    isDarkMode.value = false;
  };

  return {
    isTunnelMode, isSimulating, networkStatus, progress, timeLeft, isDarkMode, toast,
    startSimulation, stopSimulation, triggerTurbulence, triggerUkBorder, triggerFrBorder, triggerDarkTunnel, updateNetwork
  };
}