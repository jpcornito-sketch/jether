import { createClient } from '@/lib/supabase/server'
import { SalesHistory } from '@/components/shared/sales-history'

export default async function POSHistoryPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: sales } = await supabase
    .from('sales')
    .select(`
      *,
      users(full_name, email),
      sale_items(*)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="p-4 space-y-4">
      <div>
        <h1 className="text-xl font-bold">Sales History</h1>
        <p className="text-sm text-muted-foreground">View all transactions</p>
      </div>

      <SalesHistory sales={sales || []} showEmployee={false} />
    </div>
  )
}
