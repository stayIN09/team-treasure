import { createClient } from '@/lib/supabase/server'
import { createType, toggleType } from './actions'

export default async function SettingsPage(
  { params }: { params: Promise<{ teamId: string }> }
) {
  const { teamId } = await params
  const supabase = await createClient()

  const { data: types } = await supabase
    .from('contribution_types').select('*').eq('team_id', teamId)
    .order('created_at')

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-xl font-bold">Settings</h1>

      <section>
        <h2 className="font-medium mb-2">Contribution types</h2>
        <ul className="divide-y border rounded mb-3">
          {types?.map(t => (
            <li key={t.id} className="flex justify-between items-center p-3">
              <div>
                <div className="font-medium">{t.name}</div>
                <div className="text-xs text-gray-500">
                  {t.amount} · {t.frequency} {t.active ? '' : '· inactive'}
                </div>
              </div>
              <form action={toggleType}>
                <input type="hidden" name="teamId" value={teamId} />
                <input type="hidden" name="id" value={t.id} />
                <input type="hidden" name="active" value={String(!t.active)} />
                <button className="text-xs border rounded px-2 py-1">
                  {t.active ? 'Disable' : 'Enable'}
                </button>
              </form>
            </li>
          ))}
          {(!types || types.length === 0) && (
            <li className="p-3 text-sm text-gray-600">No types yet.</li>
          )}
        </ul>

        <form action={createType} className="space-y-2 border rounded p-3">
          <input type="hidden" name="teamId" value={teamId} />
          <input name="name" required placeholder="e.g. Sunday Fee"
            className="w-full border rounded px-3 py-2" />
          <input name="amount" type="number" step="0.01" required placeholder="Amount"
            className="w-full border rounded px-3 py-2" />
          <select name="frequency" className="w-full border rounded px-3 py-2">
            <option value="recurring">Recurring</option>
            <option value="one_time">One-time</option>
          </select>
          <button className="bg-black text-white rounded px-4 py-2">Add type</button>
        </form>
      </section>
    </div>
  )
}