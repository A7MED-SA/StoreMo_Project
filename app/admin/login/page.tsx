'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { signInAdmin } from '@/lib/services/auth-service'
import { ShirtIcon } from '@/components/icons'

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
    <div className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4 py-10">
      <div className="block-card relative overflow-hidden p-6 sm:p-8">
        <span aria-hidden="true" className="absolute -left-5 -top-5 h-16 w-16 rounded-full border-[3px] border-ink bg-lime" />
        <span className="relative grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-ink bg-brand text-white shadow-block">
          <ShirtIcon className="h-6 w-6" />
        </span>
        <h1 className="relative mt-4 font-display text-2xl font-extrabold">دخول الأدمن</h1>
        <p className="relative mt-1 text-sm text-muted">لوحة تحكم Store Mo</p>

        <form onSubmit={handleSubmit} className="relative mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-extrabold">البريد الإلكتروني</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-extrabold">كلمة المرور</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
            />
          </div>
          {error && (
            <p role="alert" className="rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm font-bold text-red-700">
              {error}
            </p>
          )}
          <button disabled={loading} className="btn-primary w-full disabled:opacity-50">
            {loading ? 'بيتم الدخول…' : 'دخول'}
          </button>
        </form>
      </div>
    </div>
  )
}
