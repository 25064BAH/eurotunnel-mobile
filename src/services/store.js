import { getHeaders, API_BASE_URL } from "./client";

const BOOKINGS_KEY = "eurotunnel.bookings";
const QUEUE_KEY = "eurotunnel.queue";

// --- FONCTIONS DE BASE (existantes) ---
export function calculateFare({ vehicleType, passengers, flexiplus = false }) {
  const BASE_FARES = { Moto: 95, Voiture: 135, "Camping-car": 195 };
  const base = BASE_FARES[vehicleType] ?? 135;
  const extraPassengers = Math.max(0, Number(passengers) - 2) * 18;
  const flexFee = flexiplus ? 45 : 0;
  return base + extraPassengers + flexFee;
}

function generateReference() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `ET-${code}`;
}

function readJson(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}
function writeJson(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

export function getBookings() { return readJson(BOOKINGS_KEY, []); }
export function getQueue() { return readJson(QUEUE_KEY, []); }
export function clearQueue() { writeJson(QUEUE_KEY, []); }

// --- SYNCHRONISATION (Le VRAI CŒUR DU SUJET) ---

export async function fetchBookingsFromServer() {
  if (!navigator.onLine) return getBookings();
  try {
    const res = await fetch(`${API_BASE_URL}/bookings`, { headers: getHeaders() });
    if (!res.ok) throw new Error("Erreur serveur");
    const serverBookings = await res.json();
    writeJson(BOOKINGS_KEY, serverBookings);
    return serverBookings;
  } catch (error) {
    console.warn("Échec de récupération, utilisation du cache local.");
    return getBookings();
  }
}

export async function addBooking(data) {
  const isOnline = navigator.onLine;
  const newBooking = {
    id: "local_" + Date.now(),
    reference: generateReference(),
    route: data.route,
    departureDate: data.departureDate,
    departureTime: data.departureTime,
    vehicleType: data.vehicleType,
    passengers: Number(data.passengers),
    flexiplus: data.flexiplus,
    price: calculateFare(data),
    synced: false,
    createdAt: new Date().toISOString()
  };

  // 1. On ajoute d'abord en local (UX immédiate)
  const currentBookings = getBookings();
  writeJson(BOOKINGS_KEY, [newBooking, ...currentBookings]);

  // 2. On tente la synchronisation si on est en ligne
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newBooking)
      });

      if (res.ok) {
        const savedBooking = await res.json();
        // On met à jour l'ID local avec le vrai ID MongoDB et on marque synced
        const updated = getBookings().map(b => b.id === newBooking.id ? { ...savedBooking, synced: true } : b);
        writeJson(BOOKINGS_KEY, updated);
        return updated;
      } else {
        // Si le serveur rejette (ex: date passée), on supprime du local et on lève une erreur
        const err = await res.json();
        writeJson(BOOKINGS_KEY, getBookings().filter(b => b.id !== newBooking.id));
        throw new Error(err.error || "Validation échouée");
      }
    } catch (error) {
      if (error.message.includes("passé") || error.message.includes("invalide")) throw error;
      // Si c'est une erreur réseau, on laisse en local et on met en file d'attente
      console.warn("Réseau instable, ajout à la file d'attente.");
      queueAction("CREATE", newBooking);
    }
  } else {
    // 3. Si hors ligne, on met en file d'attente
    queueAction("CREATE", newBooking);
  }
  return getBookings();
}

export async function deleteBooking(id) {
  // Suppression locale immédiate
  const updated = getBookings().filter(b => b.id !== id && b._id !== id);
  writeJson(BOOKINGS_KEY, updated);

  if (navigator.onLine) {
    try {
      await fetch(`${API_BASE_URL}/bookings/${id}`, { method: 'DELETE', headers: getHeaders() });
    } catch (e) {
      queueAction("DELETE", { id });
    }
  } else {
    queueAction("DELETE", { id });
  }
  return updated;
}

function queueAction(type, payload) {
  const queue = getQueue();
  queue.push({ type, payload, queuedAt: new Date().toISOString() });
  writeJson(QUEUE_KEY, queue);
}

export async function syncWithServer() {
  const queue = getQueue();
  if (queue.length === 0 || !navigator.onLine) return getBookings();

  try {
    const res = await fetch(`${API_BASE_URL}/sync`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ actions: queue })
    });
    
    if (res.ok) {
      const data = await res.json();
      writeJson(BOOKINGS_KEY, data.bookings); // Le serveur renvoie l'état frais
      clearQueue();
    }
  } catch (error) {
    console.error("Échec de la synchronisation globale.", error);
  }
  return getBookings();
}