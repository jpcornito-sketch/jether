import { createClient } from '@/lib/supabase/server'
import { DashboardStats } from '@/components/admin/dashboard-stats'
import { RecentSales } from '@/components/admin/recent-sales'
import { SalesChart } from '@/components/admin/sales-chart'

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Get today's date range
  const today = new Date()
  const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString()
  const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString()

  // Get today's sales
  const { data: todaySales } = await supabase
    .from('sales')
    .select('total_amount')
    .gte('created_at', startOfDay)
    .lte('created_at', endOfDay)

  // Get all-time sales
  const { data: allSales } = await supabase
    .from('sales')
    .select('total_amount, created_at')
    .order('created_at', { ascending: false })

  // Get product count
  const { count: productCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })

  // Get recent sales with items
  const { data: recentSales } = await supabase
    .from('sales')
    .select(`
      *,
      users(full_name),
      sale_items(*)
    `)
    .order('created_at', { ascending: false })
    .limit(5)

  // Calculate stats
  const todayTotal = todaySales?.reduce((sum, sale) => sum + Number(sale.total_amount), 0) || 0
  const allTimeTotal = allSales?.reduce((sum, sale) => sum + Number(sale.total_amount), 0) || 0
  const transactionCount = allSales?.length || 0

  // Calculate daily sales for chart (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return date.toISOString().split('T')[0]
  })

  const dailySales = last7Days.map(date => {
    const dayTotal = allSales
      ?.filter(sale => sale.created_at.startsWith(date))
      .reduce((sum, sale) => sum + Number(sale.total_amount), 0) || 0
    return {
      date,
      total: dayTotal,
    }
  })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to JC Admin Panel</p>
      </div>

      <DashboardStats
        todayTotal={todayTotal}
        allTimeTotal={allTimeTotal}
        transactionCount={transactionCount}
        productCount={productCount || 0}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesChart data={dailySales} />
        <RecentSales sales={recentSales || []} />
      </div>
    </div>
  )
}
