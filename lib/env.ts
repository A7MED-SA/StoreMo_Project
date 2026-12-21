function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable: ${name}`)
  return value
}

export const env = {
  get supabaseUrl(): string {
    return requireEnv('NEXT_PUBLIC_SUPABASE_URL')
  },
  get supabaseAnonKey(): string {
    return requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
  },
  get whatsappNumber(): string {
    return process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ''
  },
}
