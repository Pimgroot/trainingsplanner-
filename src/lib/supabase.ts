import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ziqaretckjagqpxpkkdi.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_0mJ1lwEIejHKgCxenHNFog_g1cmxxKX'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
