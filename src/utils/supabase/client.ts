import { createBrowserClient } from '@supabase/ssr'

// Hardcoded values for easy deployment without environment variables
const SUPABASE_URL = 'https://ltylytgrezfrefyhojwz.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0eWx5dGdyZXpmcmVmeWhvand6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5ODYxNjEsImV4cCI6MjA3MjU2MjE2MX0.8tB8So6r-PvZWJjaI3CeiX-nOU35jtP2LhMENqmKVBc'

export function createClient() {
  return createBrowserClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  )
}