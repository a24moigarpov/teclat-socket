<template>
  <h1 style="color: yellow; font-family: fantasy;">Joc de Paraules</h1>
  <br />
  <div class="game-engine">
    <div class="paraules-container">
      <div
        v-for="(paraula, index) in estatDelJoc.paraules"
        :key="paraula.id"
        class="paraula"
        :class="{ 'palabra-correcta': paraula.estat === 'completada' }"
      >
        <span
          v-for="(lletra, i) in paraula.text.split('')"
          :key="i"
          :class="index === estatDelJoc.indexParaulaActiva ? getClasseLletra(i) : ''"
        >
          {{ lletra }}
        </span>
      </div>

      <div>
         <h2 style="color: yellow; font-family: fantasy;">ESTADISTIQUES</h2>
        <h3 class="paraula" style="font-weight: bold;">
          Errors paraula actual: <span style="color: red;">{{ errorsActuals }}</span>
        </h3>

        <h3 class="paraula" style="font-weight: bold;">
          Paraules completades: <span style="color: palegreen;">{{ estatDelJoc.estadistiques.length }}</span>
        </h3>

        <h3 class="paraula" style="font-weight: bold;">
          Temps total: <span style="color: palegreen;">{{ estatDelJoc.estadistiques.reduce((acc, curr) => acc + curr.temps, 0) }} ms</span>
        </h3>
      </div>
    </div>
  <input
      ref="textInput"
      type="text"
      class="text-input"
      v-model="estatDelJoc.textEntrat"
      @input="validarProgres"
      placeholder="Comença a escriure..."
      autocomplete="off"
    />
    <br><br>
    <!-- Teclat visual -->
    <div v-for="(fila, filaIndex) in filesDelTeclat" :key="filaIndex" class="keyboard-row">
      <span
        v-for="lletra in fila"
        :key="lletra"
        class="keyboard-key"
        :class="lletra === teclaPremuda ? 'tecla-premuda' : ''"
      >
        {{ lletra }}
      </span>
    </div>

    <br />
  
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'

const estatDelJoc = ref({
  paraules: [
    { id: 1, text: 'component', estat: 'pendent' },
    { id: 2, text: 'reactivitat', estat: 'pendent' },
    { id: 3, text: 'javascript', estat: 'pendent' },
    { id: 4, text: 'framework', estat: 'pendent' },
    { id: 5, text: 'template', estat: 'pendent' }
  ],
  indexParaulaActiva: 0,
  textEntrat: '',
  estadistiques: []
})

const paraulaActiva = computed(() => {
  const idx = estatDelJoc.value.indexParaulaActiva
  return idx >= 0 && idx < estatDelJoc.value.paraules.length
    ? estatDelJoc.value.paraules[idx]
    : null
})

let tempsIniciParaula = 0

function iniciarCronometreParaula() {
  tempsIniciParaula = Date.now()
}

function validarProgres() {
  // No fer res si no hi ha paraula activa
  if (!paraulaActiva.value) return

  // Iniciar cronòmetre al escriure la primera lletra
  if (estatDelJoc.value.textEntrat.length === 1 && tempsIniciParaula === 0) {
    iniciarCronometreParaula()
  }

  // Comprovar si la paraula està completa
  if (estatDelJoc.value.textEntrat === paraulaActiva.value.text) {
    const tempsTrigat = Date.now() - tempsIniciParaula

    estatDelJoc.value.estadistiques.push({
      paraula: paraulaActiva.value.text,
      temps: tempsTrigat,
      errors: errorsActuals.value
    })

    // marcar com a completada
    paraulaActiva.value.estat = 'completada'
    estatDelJoc.value.indexParaulaActiva++
    estatDelJoc.value.textEntrat = ''
    tempsIniciParaula = 0
  }
}

// Computed per comptar errors en la paraula actual (protegint si no hi ha cap)
const errorsActuals = computed(() => {
  const paraula = paraulaActiva.value
  if (!paraula) return 0
  let errors = 0
  for (let i = 0; i < estatDelJoc.value.textEntrat.length; i++) {
    if (estatDelJoc.value.textEntrat[i] !== paraula.text[i]) {
      errors++
    }
  }
  return errors
})

// Funció auxiliar per retornar la classe de cada lletra
function getClasseLletra(i) {
  const entrada = estatDelJoc.value.textEntrat
  const paraula = paraulaActiva.value
  if (!paraula) return ''
  if (entrada[i] === paraula.text[i]) return 'lletra-activa'
  if (i < entrada.length && entrada[i] !== paraula.text[i]) return 'lletra-incorrecta'
  return ''
}

// teclat
const filesDelTeclat = ref([
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
])

const teclaPremuda = ref('') // tecla que se mostra com a premuda (uppercase)
const textInput = ref(null)

function handleKeyDown(event) {
  const key = String(event.key)
  const keyUpper = key.toUpperCase()

  // Solo mostramos el "flash" y nos aseguramos de que el input tenga el foco.
  // No modificamos estatDelJoc.value.textEntrat aquí para evitar duplicar la letra.
  if (/^[a-zA-Z]$/.test(key)) {
    teclaPremuda.value = keyUpper
    if (document.activeElement !== textInput.value) {
      // si el usuario no tiene el input enfocado, lo enfocamos
      textInput.value?.focus()
      // no añadimos el carácter manualmente: el navegador lo insertará en el input
    }
  } else if (key === 'Backspace') {
    teclaPremuda.value = 'BACK'
    if (document.activeElement !== textInput.value) {
      textInput.value?.focus()
      // la eliminación será manejada por el propio input cuando tenga foco
    }
  } else if (key === 'Enter') {
    teclaPremuda.value = 'ENTER'
    // validar (puede ser opcional si prefieres dejar que el input lo haga)
    validarProgres()
  } else {
    teclaPremuda.value = keyUpper
  }

  // limpiar el flash después de un corto tiempo
  window.setTimeout(() => {
    teclaPremuda.value = ''
  }, 120)
}

// utilitat per mantenir majúscules/minúscules segons el que vulguem al model.
// Aquí el model conté text en minúscula a les paraules, així que convertim a minúscula.
function keyLowerOrUpper(rawKey) {
  // retornem en minúscula per adaptar a paraules definides en minúscules
  return rawKey.toLowerCase()
}

onMounted(async () => {
  window.addEventListener('keydown', handleKeyDown)
  // focusar l'input quan el component monta
  await nextTick()
  textInput.value?.focus()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.lletra-activa {
  color: #42b883; /* Verde para letras correctamente escritas */
  font-weight: bold;
}

.lletra-incorrecta {
  color: red;
  font-weight: bold;
}

.palabra-correcta {
  color: #42b883;
}

.paraules-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  font-weight: bold;
}

.paraula {
  font-size: 20px;
  font-family: 'Courier New', Courier, monospace;
  margin-bottom: 10px;
}

/* Teclat visual */
.keyboard-row {
  display: flex;
  gap: 8px;
  margin: 6px 0;
  justify-content: center;
}

.keyboard-key {
  min-width: 34px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: #222;
  color: #fff;
  font-weight: 700;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.5);
  user-select: none;
}

/* Estil de la tecla quan es prem (flash) */
.tecla-premuda {
  background: linear-gradient(180deg, #ffd54f, #ffb300);
  color: #111;
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(255, 165, 0, 0.3);
}

/* input */
.text-input {
  margin-top: 12px;
  width: 100%;
  padding: 10px;
  font-size: 18px;
  border-radius: 6px;
  border: 1px solid #ccc;
}
</style>