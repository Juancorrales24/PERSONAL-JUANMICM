import { useEffect, useState, useMemo } from 'react'
import { supabase } from '../supabaseClient.js'
import PanelPersona from './PanelPersona.jsx'

function rotuloGeneracion(g) {
  if (g === null || g === undefined) return 'Sin parentesco directo'
  if (g === 0) return 'Mi generación'
  if (g === 1) return 'Padres, tíos'
  if (g === 2) return 'Abuelos'
  if (g === 3) return 'Bisabuelos'
  if (g === 4) return 'Tatarabuelos'
  if (g > 4) return `${g} generaciones antes`
  if (g === -1) return 'Hijos, sobrinos'
  if (g === -2) return 'Nietos'
  if (g === -3) return 'Bisnietos'
  return `${Math.abs(g)} generaciones después`
}

function anios(p) {
  const n = p.fecha_nacimiento ? p.fecha_nacimiento.slice(0, 4) : '?'
  if (!p.vivo || p.fecha_fallecimiento) {
    const f = p.fecha_fallecimiento ? p.fecha_fallecimiento.slice(0, 4) : '?'
    return `${n} – ${f}`
  }
  return `n. ${n}`
}

export default function Arbol({ egoId, onCambiarEgo }) {
  const [ego, setEgo] = useState(null)
  const [parentela, setParentela] = useState([])
  const [seleccion, setSeleccion] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  async function cargar() {
    setCargando(true)
    setError('')
    const [{ data: e, error: e1 }, { data: rel, error: e2 }] = await Promise.all([
      supabase.from('person').select('*').eq('id', egoId).single(),
      supabase.rpc('parentescos_desde', { p_ego: egoId }),
    ])
    if (e1) setError(e1.message)
    else setEgo(e)
    if (e2) setError(e2.message)
    else setParentela(rel || [])
    setCargando(false)
  }

  useEffect(() => {
    if (egoId) cargar()
  }, [egoId])

  const grupos = useMemo(() => {
    const mapa = new Map()
    for (const p of parentela) {
      const g = p.tipo === 'sin_relacion' ? null : p.generacion
      if (!mapa.has(g)) mapa.set(g, [])
      mapa.get(g).push(p)
    }
    // ordenar: generaciones mayores primero, sin_relacion al final
    return [...mapa.entries()].sort((a, b) => {
      if (a[0] === null) return 1
      if (b[0] === null) return -1
      return b[0] - a[0]
    })
  }, [parentela])

  if (cargando) return <p className="vacio">Cargando el archivo…</p>

  return (
    <section>
      <h2 className="seccion__titulo">Árbol</h2>
      <p className="seccion__ayuda">
        Todo se calcula respecto a ti. Toca cualquier ficha para ver sus vínculos y añadir parientes desde ahí.
      </p>

      {error && <p className="mensaje-error">{error}</p>}

      {/* Ego */}
      {ego && (
        <div className="generacion">
          <div className="generacion__rotulo"><span>Yo</span></div>
          <div className="tarjetas">
            <button className="tarjeta tarjeta--ego" onClick={() => setSeleccion({ ...ego, nombre_relacion: 'yo' })}>
              <span className="tarjeta__relacion">yo</span>
              <h3 className="tarjeta__nombre">{ego.nombres} {ego.apellidos}</h3>
              <div className="tarjeta__meta"><span>{anios(ego)}</span></div>
            </button>
          </div>
        </div>
      )}

      {parentela.length === 0 ? (
        <p className="vacio">
          Aún no hay más personas. Abre tu ficha y usa “añadir padre”, “añadir hijo” o “añadir pareja” para empezar.
        </p>
      ) : (
        grupos.map(([gen, personas]) => (
          <div className="generacion" key={String(gen)}>
            <div className="generacion__rotulo"><span>{rotuloGeneracion(gen)}</span></div>
            <div className="tarjetas">
              {personas
                .sort((a, b) => a.nombres.localeCompare(b.nombres))
                .map((p) => (
                  <button key={p.persona_id} className="tarjeta" onClick={() => setSeleccion({ id: p.persona_id, ...p })}>
                    <span className="tarjeta__relacion">
                      {p.nombre_relacion}
                      {p.tiene_adoptiva && <span className="etiqueta-adoptiva">adopción</span>}
                    </span>
                    <h3 className="tarjeta__nombre">{p.nombres} {p.apellidos}</h3>
                    <div className="tarjeta__meta">
                      <span className={!p.vivo ? 'tarjeta__difunto' : ''}>{anios(p)}</span>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        ))
      )}

      {seleccion && (
        <PanelPersona
          persona={seleccion}
          egoId={egoId}
          onCerrar={() => setSeleccion(null)}
          onCambio={() => { cargar(); }}
          onIrA={(id) => {
            const encontrada = parentela.find((x) => x.persona_id === id)
            if (encontrada) setSeleccion({ id, ...encontrada })
            else if (id === egoId && ego) setSeleccion({ ...ego, nombre_relacion: 'yo' })
          }}
          onHacerEgo={(id) => { setSeleccion(null); onCambiarEgo(id); }}
        />
      )}
    </section>
  )
}
