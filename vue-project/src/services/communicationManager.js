import { io } from 'socket.io-client'
import { ref } from 'vue'

const DEFAULT_URL = 'http://a24moigarpov.daw.inspedralbes.cat:21807'

let socket = null
const connected = ref(false)
// Map d'esdeveniments buffered: event -> [callbacks]
const bufferedListeners = {}

/** Crea la instància del socket i adjunta handlers bàsics i listeners ja registrats */
function createSocket(url = DEFAULT_URL) {
  if (socket) return
  socket = io(url, {
    autoConnect: false,
    transports: ['websocket', 'polling'],
  })

  socket.on('connect', () => {
    connected.value = true
  })

  socket.on('disconnect', (reason) => {
    connected.value = false
  })

  socket.on('connect_error', (err) => {
    console.error('communicationManager: connect_error', err)
  })

  // Adjuntar qualsevol listener registrat prèviament
  Object.keys(bufferedListeners).forEach((event) => {
    bufferedListeners[event].forEach((cb) => {
      socket.on(event, cb)
    })
  })
}

/** Afegeix un callback a bufferedListeners i al socket si existeix */
function _registerListener(event, cb) {
  if (!bufferedListeners[event]) bufferedListeners[event] = []
  bufferedListeners[event].push(cb)
  if (socket) socket.on(event, cb)
}

/** Elimina un callback de bufferedListeners i del socket si existeix */
function _removeListener(event, cb) {
  if (bufferedListeners[event]) {
    bufferedListeners[event] = bufferedListeners[event].filter((f) => f !== cb)
    if (bufferedListeners[event].length === 0) delete bufferedListeners[event]
  }
  if (socket) socket.off(event, cb)
}

const communicationManager = {
  connected, // ref reactiu que pots importar i "watch"-ear des de components

  connect(playerName = '', url = DEFAULT_URL) {
    if (!socket) createSocket(url)

    if (!socket.connected) {
      socket.connect()
      socket.once('connect', () => {
        if (playerName && playerName.trim() !== '') {
          socket.emit('setPlayerName', playerName.trim())
        }
      })
    } else {
      if (playerName && playerName.trim() !== '') {
        socket.emit('setPlayerName', playerName.trim())
      }
    }
  },

  disconnect() {
    if (socket) {
      try {
        socket.disconnect()
      } catch (e) {
        console.warn('communicationManager: error on disconnect', e)
      }
      socket = null
    }
    connected.value = false
  },

  send(event, payload) {
    if (socket && socket.connected) {
      socket.emit(event, payload)
    } else {
      console.warn(`communicationManager: socket not connected, cannot emit '${event}'`)
    }
  },

  on(event, cb) {
    _registerListener(event, cb)
  },

  off(event, cb) {
    _removeListener(event, cb)
  },

  onUpdatePlayerList(cb) {
    this.on('updatePlayerList', cb)
  },

  offUpdatePlayerList(cb) {
    this.off('updatePlayerList', cb)
  },

  _getSocketInstance() {
    return socket
  },
}

export default communicationManager
