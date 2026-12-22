import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { setPaymentStatus } from './actions'

const LABEL = { paid: 'Paid', pending: 'Pending', not_paid: 'Not paid' } as const
const STYLE = {
  paid: 'bg-green-600 text-white border-green-600',
  pending: 'bg-amber-500 text-white border-amber-500',
  not_paid: 'bg-red-600 text-white border-red-600',
} as const

export default async function CyclePage(
  { params }: { params: Promise<{ teamId: string; cycleId: string }> }
) {
  const { teamId, cycleId } = await params
  const supabase = await createClient()

  const { data: cycle } = await supabase
    .from('contribution_cycles')
    .select('*, contribution_types(name)')
    .eq('id', cycleId)
    .eq('team_id', teamId)
    .maybeSingle()
  if (!cycle) notFound()

  const { data: members } = await supabase
    .from('memberships')
    .select('user_id, role, profiles(id, full_name, phone)')
    .eq('team_id', teamId)
    .eq('status', 'active')
    .order('created_at')

  const { data: payments } = await supabase
    .from('payments')
    .select('*')
    .eq('cycle_id', cycleId)
    .eq('voided', false)

  const byMember = new Map((payments ?? []).map(p => [p.member_id, p]))

  const totalPaid = (payments ?? [])
    .filter(p => p.status === 'paid')
    .reduce((s, p) => s + Number(p.amount), 0)
  const target = Number(cycle.amount_expected_per_member) * (members?.length ?? 0)

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-4">
      <header>
        <h1 className="text-xl font-bold">{cycle.title}</h1>
        <p className="text-sm text-gray-600">
          {cycle.contribution_types.name} · {cycle.amount_expected_per_member} per member
          {cycle.due_date ? ` · due ${cycle.due_date}` : ''}
        </p>
        <p className="text-sm mt-1">
          Collected: <b>{totalPaid}</b> / {target}
        </p>
      </header>

      <ul className="divide-y border rounded">
        {members?.map(m => {
          const status = (byMember.get(m.user_id)?.status ?? 'not_paid')
          return (
            <li key={m.user_id} className="flex items-center justify-between p-3 gap-2">
              <div className="min-w-0">
                <div className="font-medium truncate">{m.profiles.full_name}</div>
                <div className="text-xs text-gray-500">{m.role}</div>
              </div>
              <div className="flex gap-2 shrink-0">
                {(['paid', 'pending', 'not_paid'] as const).map(s => (
                  <form key={s} action={setPaymentStatus}>
                    <input type="hidden" name="cycleId" value={cycleId} />
                    <input type="hidden" name="teamId" value={teamId} />
                    <input type="hidden" name="memberId" value={m.user_id} />
                    <input type="hidden" name="status" value={s} />
                    <button
                      className={`px-2.5 py-1 rounded text-xs border ${
                        status === s ? STYLE[s] : 'bg-white text-gray-700'
                      }`}
                    >
                      {LABEL[s]}
                    </button>
                  </form>
                ))}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}