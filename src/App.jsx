import { useState, useEffect, useCallback } from 'react'

const VACIO = 0
const PARED = 1
const META  = 2
const CAJA  = 3
const CAJA_EN_META = 4
const JUGADOR = 5
const JUGADOR_EN_META = 6

const NIVELES = [
  [
    [1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1],
    [1,0,0,2,0,0,1],
    [1,0,3,5,3,0,1],
    [1,0,0,2,0,0,1],
    [1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1],
  ],
  [
    [1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,1],
    [1,0,1,1,0,0,0,1],
    [1,0,1,2,0,0,0,1],
    [1,0,0,3,0,3,0,1],
    [1,0,0,0,5,0,0,1],
    [1,0,0,2,0,0,0,1],
    [1,1,1,1,1,1,1,1],
  ],
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,0,0,0,1],
    [1,0,0,2,0,3,0,0,1],
    [1,0,0,0,5,0,0,0,1],
    [1,0,0,3,0,2,0,0,1],
    [1,0,0,0,1,1,1,0,1],
    [1,0,0,2,0,0,3,0,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1],
  ],
  [
    [0,1,1,1,1,1,0],
    [1,1,0,0,0,1,1],
    [1,0,0,3,0,0,1],
    [1,0,3,5,3,0,1],
    [1,1,0,3,0,1,1],
    [0,1,1,2,1,1,0],
    [0,0,1,2,1,0,0],
    [0,0,1,2,1,0,0],
    [0,0,1,0,1,0,0],
    [0,0,1,1,1,0,0],
  ],
]

const COLORES = {
  [VACIO]:          '#f0e8d0',
  [PARED]:          '#555',
  [META]:           '#f0c040',
  [CAJA]:           '#a0522d',
  [CAJA_EN_META]:   '#2ecc71',
  [JUGADOR]:        '#3498db',
  [JUGADOR_EN_META]:'#2980b9',
}

const EMOJIS = {
  [JUGADOR]:        '🧍',
  [JUGADOR_EN_META]:'🧍',
  [CAJA]:           '📦',
  [CAJA_EN_META]:   '✅',
  [META]:           '⭕',
  [PARED]:          '',
  [VACIO]:          '',
}

function copiarTablero(t) { return t.map(f => [...f]) }

function encontrarJugador(t) {
  for (let y = 0; y < t.length; y++)
    for (let x = 0; x < t[y].length; x++)
      if (t[y][x] === JUGADOR || t[y][x] === JUGADOR_EN_META)
        return [y, x]
}

function gano(t) { return !t.some(f => f.includes(CAJA)) }

function mover(tablero, dy, dx) {
  const [py, px] = encontrarJugador(tablero)
  const ny = py + dy
  const nx = px + dx
  if (tablero[ny][nx] === PARED) return tablero
  const t = copiarTablero(tablero)
  t[py][px] = tablero[py][px] === JUGADOR_EN_META ? META : VACIO
  if (t[ny][nx] === CAJA || t[ny][nx] === CAJA_EN_META) {
    const cy = ny + dy, cx = nx + dx
    if (t[cy][cx] === PARED || t[cy][cx] === CAJA || t[cy][cx] === CAJA_EN_META) return tablero
    t[cy][cx] = t[cy][cx] === META ? CAJA_EN_META : CAJA
  }
  t[ny][nx] = (tablero[ny][nx] === META || tablero[ny][nx] === CAJA_EN_META) ? JUGADOR_EN_META : JUGADOR
  return t
}

export default function App() {
  const [nivelActual, setNivelActual] = useState(0)
  const [tablero, setTablero]         = useState(NIVELES[0].map(f => [...f]))
  const [movimientos, setMovimientos] = useState(0)
  const [ganaste, setGanaste]         = useState(false)

  const moverJugador = useCallback((dy, dx) => {
    if (ganaste) return
    setTablero(prev => {
      const nuevo = mover(prev, dy, dx)
      if (nuevo === prev) return prev
      setMovimientos(m => m + 1)
      if (gano(nuevo)) setGanaste(true)
      return nuevo
    })
  }, [ganaste])

  useEffect(() => {
    const handleKey = (e) => {
      switch(e.key) {
        case 'ArrowUp':    moverJugador(-1,  0); break
        case 'ArrowDown':  moverJugador( 1,  0); break
        case 'ArrowLeft':  moverJugador( 0, -1); break
        case 'ArrowRight': moverJugador( 0,  1); break
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [moverJugador])

  const reiniciar = () => {
    setTablero(NIVELES[nivelActual].map(f => [...f]))
    setMovimientos(0)
    setGanaste(false)
  }

  const siguienteNivel = () => {
    const siguiente = nivelActual + 1
    if (siguiente >= NIVELES.length) return
    setNivelActual(siguiente)
    setTablero(NIVELES[siguiente].map(f => [...f]))
    setMovimientos(0)
    setGanaste(false)
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:20, fontFamily:'sans-serif' }}>
      <h1>Sokoban</h1>
      <p>Nivel {nivelActual + 1} / {NIVELES.length} · Movimientos: {movimientos}</p>

      {ganaste && (
        <div style={{ color:'#2ecc71', fontSize:24, fontWeight:'bold', margin:8, textAlign:'center' }}>
          🎉 ¡Ganaste el nivel {nivelActual + 1}!
          {nivelActual < NIVELES.length - 1
            ? <button onClick={siguienteNivel} style={{ marginLeft:16, fontSize:16 }}>Siguiente nivel ➡️</button>
            : <p>🏆 ¡Completaste todos los niveles!</p>
          }
        </div>
      )}

      <div style={{ border:'2px solid #333', display:'inline-block', marginBottom:16 }}>
        {tablero.map((fila, y) => (
          <div key={y} style={{ display:'flex' }}>
            {fila.map((celda, x) => (
              <div key={x} style={{
                width: 60, height: 60,
                backgroundColor: COLORES[celda],
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 28, border: '1px solid rgba(0,0,0,0.1)',
              }}>
                {EMOJIS[celda]}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
        <button onClick={() => moverJugador(-1, 0)}>⬆️</button>
        <div style={{ display:'flex', gap:8 }}>
          <button onClick={() => moverJugador(0, -1)}>⬅️</button>
          <button onClick={() => moverJugador(1, 0)}>⬇️</button>
          <button onClick={() => moverJugador(0, 1)}>➡️</button>
        </div>
        <button onClick={reiniciar} style={{ marginTop:8 }}>🔄 Reiniciar</button>
      </div>
    </div>
  )
}