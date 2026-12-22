'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateRole(formData: FormData) {
  const supabase = await createClient()
  const teamId = formData.get('teamId') as string
  const memberId = formData.get('memberId') as string
  const role = formData.get('role') as 'admin' | 'treasurer' | 'member'
  await supabase.from('memberships').update({ role })
    .eq('team_id', teamId).eq('user_id', memberId)
  revalidatePath(`/teams/${teamId}/members`)
}

export async function removeMember(formData: FormData) {
  const supabase = await createClient()
  const teamId = formData.get('teamId') as string
  const memberId = formData.get('memberId') as string
  await supabase.from('memberships').update({ status: 'removed' })
    .eq('team_id', teamId).eq('user_id', memberId)
  revalidatePath(`/teams/${teamId}/members`)
}