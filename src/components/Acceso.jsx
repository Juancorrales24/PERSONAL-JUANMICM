import { useState } from 'react'
import { supabase } from '../supabaseClient.js'

export default function Acceso() {
  const [modo, setModo] = useState('entrar') // 'entrar' | 'crear'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [cargando, setCargando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setError('')
    setAviso('')
    setCargando(true)

    if (modo === 'entrar') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setError(error.message)
      } else {
        setAviso('Cuenta creada. Si tu proyecto pide confirmación por correo, revisa tu bandeja antes de entrar.')
      }
    }
    setCargando(false)
  }

  return (
    <div className="acceso">
      <div className="acceso__ficha">
        <p className="encabezado__eyebrow">Archivo genealógico &middot; privado</p>
        <h1 className="acceso__titulo">{modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}</h1>

        {error && <p className="mensaje-error">{error}</p>}
        {aviso && <p className="mensaje-aviso">{aviso}</p>}

        <form onSubmit={enviar}>
          <label>
            Correo
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Contraseña
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button className="btn btn--sello" type="submit" disabled={cargando} style={{ width: '100%', marginTop: 8 }}>
            {cargando ? 'Un momento…' : modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}
          </button>
        </form>

        <button
          className="acceso__toggle"
          onClick={() => {
            setModo(modo === 'entrar' ? 'crear' : 'entrar')
            setError('')
            setAviso('')
          }}
        >
          {modo === 'entrar' ? '¿No tienes cuenta? Créala' : '¿Ya tienes cuenta? Entra'}
        </button>
      </div>
    </div>
  )
}
