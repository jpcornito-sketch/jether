import { createClient } from '@/lib/supabase/server'
import { SalesHistory } from '@/components/shared/sales-history'

export default async function AdminHistoryPage() {
  const supabase = await createClient()

  const { data: sales } = await supabase
    .from('sales')
    .select(`
      *,
      users(full_name, email),
      sale_items(*)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sales History</h1>
        <p className="text-muted-foreground">View all transactions</p>
      </div>

      <SalesHistory sales={sales || []} showEmployee={true} />
    </div>
  )
}
