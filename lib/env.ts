// NOTE: NEXT_PUBLIC_* values must be referenced statically (process.env.NEXT_PUBLIC_X)
// so Next.js can inline them into the browser bundle. Dynamic access like
// process.env[name] is undefined in the browser.

export const env = {
  get supabaseUrl(): string {
    const value = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!value) throw new Error('Missing environment variable: NEXT_PUBLIC_SUPABASE_URL')
    return value
  },
  get supabaseAnonKey(): string {
    const value = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!value) throw new Error('Missing environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY')
    return value
  },
  get whatsappNumber(): string {
    return process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ''
  },
}
