import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

async function sendMagicLink(formData: FormData) {
  'use server'
  const email = (formData.get('email') as string).trim()
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback` },
  })
  if (error) redirect('/login?error=' + encodeURIComponent(error.message))
  redirect('/login?sent=1')
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>
}) {
  const { sent, error } = await searchParams

  return (
    <main className="max-w-sm mx-auto p-6 mt-24">
      <h1 className="text-2xl font-bold mb-1">Team Treasurer</h1>
      <p className="text-sm text-gray-600 mb-6">Every team gets its own digital treasurer.</p>
      {sent ? (
        <p className="text-green-700 text-sm">Check your email for a login link.</p>
      ) : (
        <form action={sendMagicLink} className="space-y-3">
          <input name="email" type="email" required placeholder="you@example.com"
            className="w-full border rounded px-3 py-2" />
          <button className="w-full bg-black text-white rounded px-3 py-2">Send login link</button>
          {error && <p className="text-red-600 text-sm">{error}</p>}
        </form>
      )}
    </main>
  )
}