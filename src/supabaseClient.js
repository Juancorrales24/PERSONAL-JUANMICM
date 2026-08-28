import { createClient } from '@supabase/supabase-js'

// Fallback embebido: es la publishable key (pública por diseño, protegida
// por RLS), no un secreto. Se sobreescribe con las env vars si existen.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://sonzdfaperakttfvtbtd.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_TO5_iYj-HJZ_SN_aD42mSg_LmlOT6dq'

export const supabase = createClient(url, key)
