<script setup>
import { ref, onUnmounted } from 'vue';
import GameEngine from './components/GameEngine.vue';
import communicationManager from './services/communicationManager.js';

const vistaActual = ref('salaEspera'); // 'salaEspera', 'lobby', 'joc'
const nomJugador = ref('');
const jugadors = ref([]);
let playerListHandler = null;

function connectarAlServidor() {
  const name = nomJugador.value?.trim();
  if (!name) {
    alert('Introdueix el teu nom abans de connectar.');
    return;
  }

  // Si ja hi havia un handler, netegem-lo
  if (playerListHandler) {
    communicationManager.offUpdatePlayerList(playerListHandler);
    playerListHandler = null;
  }

  // Creem i registrem el handler per actualitzar la llista
  playerListHandler = (lista) => {
    jugadors.value = Array.isArray(lista) ? lista : [];
  };
  communicationManager.onUpdatePlayerList(playerListHandler);

  // Connectem i enviem el nom
  communicationManager.connect(name);

  // Canviem a la vista del lobby
  vistaActual.value = 'lobby';
}

onUnmounted(() => {
  if (playerListHandler) {
    communicationManager.offUpdatePlayerList(playerListHandler);
    playerListHandler = null;
  }
  // Opcional: communicationManager.disconnect();
});
</script>

<template>
  <main>
    <!-- VISTA 1: SALA D'ESPERA -->
    <div v-if="vistaActual === 'salaEspera'" class="vista-container">
      <h1 style="color: yellow; font-family: fantasy;">Type Racer Royale</h1>
      <input type="text" v-model="nomJugador" placeholder="Introdueix el teu nom" />
      <button @click="connectarAlServidor">Entra al Lobby</button>
    </div>

    <!-- VISTA 2: LOBBY -->
    <div v-else-if="vistaActual === 'lobby'" class="vista-container">
      <h2 style="color: yellow; font-family: fantasy;">Jugadors Connectats</h2>
      <ul>
        <li v-for="jugador in jugadors" :key="jugador.id">{{ jugador.name }}</li>
      </ul>
      <button class="start-game-btn" @click="vistaActual = 'joc'">
        Comença a Jugar!
      </button>
    </div>

    <!-- VISTA 3: JOC -->
    <div v-else-if="vistaActual === 'joc'" class="vista-container">
      <GameEngine />
    </div>
  </main>
</template>
<style>

.simple-btn {
  padding: 0.5rem 1.5rem;
  font-size: 1rem;
  color: #fff;
  background-color: #ff7a18; /* color de fondo */
  border: none;
  border-radius: 0.25rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.simple-btn:hover {
  background-color: #e06b15; /* ligeramente más oscuro al pasar el mouse */
}


</style>