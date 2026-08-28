import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabaseClient.js'
import PanelPersona from './PanelPersona.jsx'

function anios(p) {
  const n = p.fecha_nacimiento ? p.fecha_nacimiento.slice(0, 4) : '?'
  if (!p.vivo || p.fecha_fallecimiento) {
    const f = p.fecha_fallecimiento ? p.fecha_fallecimiento.slice(0, 4) : '?'
    return `${n} – ${f}`
  }
  return `n. ${n}`
}

export default function Listado({ egoId, onCambiarEgo }) {
  const [parentela, setParentela] = useState([])
  const [ego, setEgo] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [seleccion, setSeleccion] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  async function cargar() {
    setCargando(true)
    const [{ data: e }, { data: rel, error: e2 }] = await Promise.all([
      supabase.from('person').select('*').eq('id', egoId).single(),
      supabase.rpc('parentescos_desde', { p_ego: egoId }),
    ])
    setEgo(e || null)
    if (e2) setError(e2.message)
    else setParentela(rel || [])
    setCargando(false)
  }

  useEffect(() => { if (egoId) cargar() }, [egoId])

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    const todas = [
      ...(ego ? [{ persona_id: ego.id, ...ego, nombre_relacion: 'yo' }] : []),
      ...parentela,
    ]
    if (!q) return todas
    return todas.filter((p) =>
      `${p.nombres} ${p.apellidos} ${p.nombre_relacion || ''}`.toLowerCase().includes(q)
    )
  }, [parentela, ego, busqueda])

  if (cargando) return <p className="vacio">Cargando…</p>

  return (
    <section>
      <h2 className="seccion__titulo">Todas las personas</h2>
      <p className="seccion__ayuda">
        {parentela.length + (ego ? 1 : 0)} registradas. Busca por nombre o por parentesco (“tío”, “prima”…).
      </p>

      {error && <p className="mensaje-error">{error}</p>}

      <label style={{ maxWidth: 340, marginBottom: 20 }}>
        Buscar
        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="nombre o parentesco" />
      </label>

      {filtradas.length === 0 ? (
        <p className="vacio">Nada coincide con la búsqueda.</p>
      ) : (
        <div className="tarjetas">
          {filtradas.map((p) => (
            <button
              key={p.persona_id}
              className={`tarjeta ${p.persona_id === egoId ? 'tarjeta--ego' : ''}`}
              onClick={() => setSeleccion({ id: p.persona_id, ...p })}
            >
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
      )}

      {seleccion && (
        <PanelPersona
          persona={seleccion}
          egoId={egoId}
          onCerrar={() => setSeleccion(null)}
          onCambio={cargar}
          onIrA={(id) => {
            const f = filtradas.find((x) => x.persona_id === id)
            if (f) setSeleccion({ id, ...f })
          }}
          onHacerEgo={(id) => { setSeleccion(null); onCambiarEgo(id) }}
        />
      )}
    </section>
  )
}
