import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient.js'

export default function Calculadora() {
  const [personas, setPersonas] = useState([])
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [resultado, setResultado] = useState(null)
  const [error, setError] = useState('')
  const [calculando, setCalculando] = useState(false)

  useEffect(() => {
    supabase
      .from('person')
      .select('id, nombres, apellidos, sexo')
      .order('apellidos')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setPersonas(data)
      })
  }, [])

  async function calcular(e) {
    e.preventDefault()
    setError('')
    setResultado(null)
    if (!a || !b) {
      setError('Selecciona ambas personas.')
      return
    }
    setCalculando(true)

    // 1. tipo/grados crudos desde el motor
    const { data: cp, error: e1 } = await supabase.rpc('calcular_parentesco', {
      p_a: a,
      p_b: b,
    })
    if (e1 || !cp?.length) {
      setError(e1?.message || 'No se pudo calcular la relación.')
      setCalculando(false)
      return
    }
    const fila = cp[0]
    const personaB = personas.find((p) => p.id === b)

    // 2. traducción a español, usando el sexo de B (el "resultado" que se nombra)
    const { data: nombre, error: e2 } = await supabase.rpc('nombre_relacion_completo', {
      p_tipo: fila.tipo,
      p_grado_a: fila.grado_a,
      p_grado_b: fila.grado_b,
      p_sexo_x: personaB?.sexo || 'desconocido',
      p_tiene_adoptiva: fila.tiene_adoptiva,
    })

    setCalculando(false)
    if (e2) {
      setError(e2.message)
      return
    }
    setResultado({ ...fila, nombre })
  }

  return (
    <section>
      <h2 className="seccion__titulo">Cálculo de parentesco</h2>
      <p className="seccion__ayuda">Elige dos personas del registro. El sello muestra la relación de la segunda hacia la primera.</p>

      {error && <p className="mensaje-error">{error}</p>}

      <form onSubmit={calcular} className="calculadora">
        <div className="calculadora__selectores">
          <label>
            Persona A (referencia)
            <select value={a} onChange={(e) => setA(e.target.value)}>
              <option value="">Selecciona…</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombres} {p.apellidos}
                </option>
              ))}
            </select>
          </label>
          <label>
            Persona B (¿qué es de A?)
            <select value={b} onChange={(e) => setB(e.target.value)}>
              <option value="">Selecciona…</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombres} {p.apellidos}
                </option>
              ))}
            </select>
          </label>
          <button className="btn btn--sello" type="submit" disabled={calculando}>
            {calculando ? 'Calculando…' : 'Calcular'}
          </button>
        </div>

        {resultado ? (
          <div className="sello-resultado">
            <div>
              <div className="sello-resultado__nombre">{resultado.nombre}</div>
              {resultado.tipo !== 'sin_relacion' && resultado.tipo !== 'misma_persona' && (
                <div className="sello-resultado__grados">
                  grados {resultado.grado_a}–{resultado.grado_b} · {resultado.tipo.replace(/_/g, ' ')}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="sello-vacio">Elige dos personas y presiona calcular</div>
        )}
      </form>
    </section>
  )
}
