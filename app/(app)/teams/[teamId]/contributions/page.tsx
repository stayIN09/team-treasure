import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { createCycle } from './actions'

export default async function ContributionsPage(
  { params }: { params: Promise<{ teamId: string }> }
) {
  const { teamId } = await params
  const supabase = await createClient()

  const { data: types } = await supabase
    .from('contribution_types').select('*').eq('team_id', teamId).eq('active', true)

  const { data: cycles } = await supabase
    .from('contribution_cycles')
    .select('*, contribution_types(name)')
    .eq('team_id', teamId)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-xl font-bold">Contributions</h1>

      <section>
        <h2 className="font-medium mb-2">Cycles</h2>
        <ul className="space-y-2">
          {cycles?.map(c => (
            <li key={c.id}>
              <Link href={`/teams/${teamId}/contributions/${c.id}`}
                className="flex justify-between border rounded p-3 hover:bg-gray-50">
                <span>{c.title}</span>
                <span className="text-xs uppercase text-gray-500">{c.status}</span>
              </Link>
            </li>
          ))}
          {(!cycles || cycles.length === 0) && (
            <li className="text-sm text-gray-600">No cycles yet.</li>
          )}
        </ul>
      </section>

      <section>
        <h2 className="font-medium mb-2">Create a cycle</h2>
        {types && types.length > 0 ? (
          <form action={createCycle} className="space-y-3 border rounded p-3">
            <input type="hidden" name="teamId" value={teamId} />
            <select name="typeId" className="w-full border rounded px-3 py-2">
              {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <input name="title" required placeholder="e.g. Sunday 12 Jan"
              className="w-full border rounded px-3 py-2" />
            <input name="amount" type="number" step="0.01" required
              placeholder="Amount per member" className="w-full border rounded px-3 py-2" />
            <input name="dueDate" type="date"
              className="w-full border rounded px-3 py-2" />
            <button className="bg-black text-white rounded px-4 py-2">Create cycle</button>
          </form>
        ) : (
          <p className="text-sm text-gray-600">
            Create a contribution type first in <Link href={`/teams/${teamId}/settings`} className="underline">Settings</Link>.
          </p>
        )}
      </section>
    </div>
  )
}