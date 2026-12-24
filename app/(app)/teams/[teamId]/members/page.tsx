import { createClient } from '@/lib/supabase/server'
import { updateRole, removeMember } from './actions'

export default async function MembersPage(
  { params }: { params: Promise<{ teamId: string }> }
) {
  const { teamId } = await params
  const supabase = await createClient()

  const { data: team } = await supabase
    .from('teams').select('invite_code').eq('id', teamId).single()

  const { data: members } = await supabase
    .from('memberships')
    .select('user_id, role, status, profiles(full_name, phone)')
    .eq('team_id', teamId)
    .eq('status', 'active')
    .order('created_at')

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-xl font-bold">Members</h1>

      <div className="border rounded p-3 bg-gray-50">
        <p className="text-sm text-gray-600">Invite code (share in WhatsApp):</p>
        <p className="font-mono text-lg">{team?.invite_code}</p>
      </div>

      <ul className="divide-y border rounded">
        {members?.map(m => (
          <li key={m.user_id} className="flex items-center justify-between p-3 gap-2">
            <div className="min-w-0">
  {(() => {
    const profile = Array.isArray(m.profiles)
      ? m.profiles[0]
      : (m.profiles as { full_name?: string; phone?: string } | null);
    return (
      <>
        <p className="font-medium truncate">{profile?.full_name}</p>
        {profile?.phone && (
          <p className="text-xs text-gray-500">{profile.phone}</p>
        )}
      </>
    );
  })()}
</div>
            <div className="flex gap-2 items-center shrink-0">
              <form action={updateRole} className="flex gap-1">
                <input type="hidden" name="teamId" value={teamId} />
                <input type="hidden" name="memberId" value={m.user_id} />
                <select name="role" defaultValue={m.role} className="border rounded px-2 py-1 text-xs">
                  <option value="admin">admin</option>
                  <option value="treasurer">treasurer</option>
                  <option value="member">member</option>
                </select>
                <button className="text-xs border rounded px-2 py-1">Save</button>
              </form>
              <form action={removeMember}>
                <input type="hidden" name="teamId" value={teamId} />
                <input type="hidden" name="memberId" value={m.user_id} />
                <button className="text-xs text-red-600">Remove</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}