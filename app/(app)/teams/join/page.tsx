import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

async function joinTeam(formData: FormData) {
  'use server'
  const code = (formData.get('code') as string).trim()
  if (!code) redirect('/teams/join?error=Code+required')
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('join_team_by_code', { code })
  if (error) redirect('/teams/join?error=' + encodeURIComponent(error.message))
  redirect(`/teams/${data}`)
}

export default async function JoinTeamPage(
  { searchParams }: { searchParams: Promise<{ error?: string }> }
) {
  const { error } = await searchParams
  return (
    <div className="max-w-md mx-auto p-4 mt-16 space-y-4">
      <h1 className="text-xl font-bold">Join a team</h1>
      <form action={joinTeam} className="space-y-3">
        <input name="code" required placeholder="Invite code"
          className="w-full border rounded px-3 py-2" />
        <button className="bg-black text-white rounded px-4 py-2">Join</button>
        {error && <p className="text-red-600 text-sm">{error}</p>}
      </form>
    </div>
  )
}