import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'

export default async function TeamLayout({
  children, params,
}: { children: React.ReactNode; params: Promise<{ teamId: string }> }) {
  const { teamId } = await params
  const supabase = await createClient()
  const { data: team } = await supabase
    .from('teams').select('id, name').eq('id', teamId).maybeSingle()
  if (!team) notFound()

  return (
    <div>
      <header className="border-b px-4 py-2 flex items-center gap-4 overflow-x-auto">
        <Link href="/dashboard" className="text-sm text-gray-500 shrink-0">← All teams</Link>
        <span className="font-bold shrink-0">{team.name}</span>
        <nav className="flex gap-3 text-sm">
          <Link href={`/teams/${teamId}`}>Dashboard</Link>
          <Link href={`/teams/${teamId}/members`}>Members</Link>
          <Link href={`/teams/${teamId}/contributions`}>Contributions</Link>
          <Link href={`/teams/${teamId}/activity`}>Activity</Link>
          <Link href={`/teams/${teamId}/settings`}>Settings</Link>
        </nav>
      </header>
      {children}
    </div>
  )
}