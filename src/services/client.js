// src/services/client.js
const CLIENT_ID_KEY = "eurotunnel.clientId";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export function getClientId() {
  let id = localStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = "et_" + Math.random().toString(36).slice(2, 10) + "_" + Date.now().toString(36);
    localStorage.setItem(CLIENT_ID_KEY, id);
  }
  return id;
}

// On remplace le Token par le ClientId
export function getHeaders() {
  return {
    'Content-Type': 'application/json',
    'x-client-id': getClientId()
  };
}