import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ltvhsjwtmzjmsackwpzr.supabase.co' 

const supabaseKey = 'sb_publishable_e9Cameqz-VnfYP8GF734zw_LGzNy4bK'

export const supabase = createClient(supabaseUrl, supabaseKey)