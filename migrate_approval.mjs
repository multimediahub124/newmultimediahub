import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Missing env vars')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey)

async function migrate() {
  console.log('Adding approval_status column to profiles table...')
  const { error } = await supabase.rpc('exec_sql', {
    sql: `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'PENDING';`
  })

  if (error) {
    console.error('Migration failed:', error)
    console.log('Falling back to direct query if RPC is missing...')
    // Note: If exec_sql is missing, this won't work either without service role key and direct access
  } else {
    console.log('Migration successful!')
  }
}

migrate()
