import { createClient } from '@/lib/supabase/server'
import { UsersManager } from '@/components/admin/users-manager'

export default async function UsersPage() {
  const supabase = await createClient()

  const { data: users } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-muted-foreground">Manage admin and employee accounts</p>
      </div>

      <UsersManager initialUsers={users || []} />
    </div>
  )
}
