'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { signInAdmin } from '@/lib/services/auth-service'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await signInAdmin(email, password)
      router.replace('/admin/orders')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصل خطأ، حاول تاني.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4">
      <h1 className="text-2xl font-extrabold">دخول الأدمن</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="البريد الإلكتروني"
          className="w-full rounded-xl border border-brand/20 bg-white px-4 py-3 focus:border-brand focus:outline-none"
        />
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="كلمة المرور"
          className="w-full rounded-xl border border-brand/20 bg-white px-4 py-3 focus:border-brand focus:outline-none"
        />
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <button
          disabled={loading}
          className="w-full rounded-full bg-brand py-3 font-bold text-white disabled:opacity-50"
        >
          {loading ? 'بيتم الدخول…' : 'دخول'}
        </button>
      </form>
    </div>
  )
}
