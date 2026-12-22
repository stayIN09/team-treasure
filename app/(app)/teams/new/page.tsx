import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

async function createTeam(formData: FormData) {
  'use server'
  const name = (formData.get('name') as string).trim()
  if (!name) redirect('/teams/new?error=Name+required')
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('create_team', { team_name: name })
  if (error) redirect('/teams/new?error=' + encodeURIComponent(error.message))
  redirect(`/teams/${data}`)
}

export default async function NewTeamPage(
  { searchParams }: { searchParams: Promise<{ error?: string }> }
) {
  const { error } = await searchParams
  return (
    <div className="max-w-md mx-auto p-4 mt-16 space-y-4">
      <h1 className="text-xl font-bold">Create a team</h1>
      <form action={createTeam} className="space-y-3">
        <input name="name" required placeholder="e.g. Riverside FC"
          className="w-full border rounded px-3 py-2" />
        <button className="bg-black text-white rounded px-4 py-2">Create</button>
        {error && <p className="text-red-600 text-sm">{error}</p>}
      </form>
    </div>
  )
}