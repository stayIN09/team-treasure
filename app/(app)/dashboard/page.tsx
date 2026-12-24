import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { signOut } from './actions'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: memberships } = await supabase
    .from('memberships')
    .select('team_id, role, teams(id, name)')
    .eq('user_id', user!.id)
    .eq('status', 'active')

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Your teams</h1>
        <form action={signOut}>
          <button className="text-sm text-gray-600">Sign out</button>
        </form>
      </div>
      <ul className="space-y-2">
        {memberships?.map(m => (
          <li key={m.team_id}>
            <Link href={`/teams/${m.team_id}`}
              className="flex justify-between border rounded p-3 hover:bg-gray-50">
<span className="font-medium">
  {Array.isArray(m.teams)
    ? m.teams[0]?.name
    : (m.teams as { name?: string } | null)?.name}
</span>              <span className="text-xs text-gray-500 uppercase">{m.role}</span>
            </Link>
          </li>
        ))}
        {(!memberships || memberships.length === 0) && (
          <li className="text-gray-600 text-sm">No teams yet.</li>
        )}
      </ul>
      <div className="flex gap-3">
        <Link href="/teams/new" className="bg-black text-white rounded px-4 py-2 text-sm">Create team</Link>
        <Link href="/teams/join" className="border rounded px-4 py-2 text-sm">Join with code</Link>
      </div>
    </div>
  )
}