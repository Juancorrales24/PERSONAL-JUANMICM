import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient.js'

export default function Uniones() {
  const [personas, setPersonas] = useState([])
  const [uniones, setUniones] = useState([])
  const [p1, setP1] = useState('')
  const [p2, setP2] = useState('')
  const [tipo, setTipo] = useState('matrimonio')
  const [fechaInicio, setFechaInicio] = useState('')
  const [error, setError] = useState('')

  async function cargar() {
    const [{ data: pers, error: e1 }, { data: uni, error: e2 }] = await Promise.all([
      supabase.from('person').select('id, nombres, apellidos').order('apellidos'),
      supabase
        .from('union')
        .select('id, tipo, fecha_inicio, fecha_fin, persona_1_id, persona_2_id')
        .order('created_at', { ascending: false }),
    ])
    if (e1 || e2) setError((e1 || e2).message)
    setPersonas(pers || [])
    setUniones(uni || [])
  }

  useEffect(() => {
    cargar()
  }, [])

  function nombreDe(id) {
    const p = personas.find((x) => x.id === id)
    return p ? `${p.nombres} ${p.apellidos}` : '—'
  }

  async function crear(e) {
    e.preventDefault()
    setError('')
    if (!p1 || !p2) {
      setError('Selecciona ambas personas.')
      return
    }
    if (p1 === p2) {
      setError('Una persona no puede unirse consigo misma.')
      return
    }
    const { error } = await supabase.from('union').insert({
      persona_1_id: p1,
      persona_2_id: p2,
      tipo,
      fecha_inicio: fechaInicio || null,
    })
    if (error) {
      setError(error.message)
      return
    }
    setP1('')
    setP2('')
    setFechaInicio('')
    cargar()
  }

  async function eliminar(id) {
    const { error } = await supabase.from('union').delete().eq('id', id)
    if (error) setError(error.message)
    else cargar()
  }

  return (
    <section>
      <h2 className="seccion__titulo">Uniones</h2>
      <p className="seccion__ayuda">Matrimonios o parejas. Base de las relaciones por afinidad (suegros, cuñados, etc.).</p>

      {error && <p className="mensaje-error">{error}</p>}

      <form onSubmit={crear}>
        <div className="form-fila">
          <label>
            Persona 1
            <select value={p1} onChange={(e) => setP1(e.target.value)}>
              <option value="">Selecciona…</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombres} {p.apellidos}
                </option>
              ))}
            </select>
          </label>
          <label>
            Persona 2
            <select value={p2} onChange={(e) => setP2(e.target.value)}>
              <option value="">Selecciona…</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombres} {p.apellidos}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tipo
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="matrimonio">Matrimonio</option>
              <option value="union_libre">Unión libre</option>
              <option value="desconocido">Desconocido</option>
            </select>
          </label>
          <label>
            Fecha de inicio
            <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
          </label>
        </div>
        <button className="btn btn--sello" type="submit">
          Registrar unión
        </button>
      </form>

      {uniones.length === 0 ? (
        <p className="vacio">Aún no hay uniones registradas.</p>
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Persona 1</th>
              <th>Persona 2</th>
              <th>Tipo</th>
              <th>Desde</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {uniones.map((u) => (
              <tr key={u.id}>
                <td>{nombreDe(u.persona_1_id)}</td>
                <td>{nombreDe(u.persona_2_id)}</td>
                <td>{u.tipo}</td>
                <td>{u.fecha_inicio || '—'}</td>
                <td>
                  <button className="btn btn--fantasma" onClick={() => eliminar(u.id)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
