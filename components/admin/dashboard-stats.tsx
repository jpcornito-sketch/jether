import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, TrendingUp, ShoppingCart, IceCreamCone } from 'lucide-react'

interface DashboardStatsProps {
  todayTotal: number
  allTimeTotal: number
  transactionCount: number
  productCount: number
}

export function DashboardStats({ 
  todayTotal, 
  allTimeTotal, 
  transactionCount, 
  productCount 
}: DashboardStatsProps) {
  const stats = [
    {
      title: "Today's Sales",
      value: `₱${todayTotal.toFixed(2)}`,
      icon: DollarSign,
      description: "Total revenue today",
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
    },
    {
      title: "All-Time Revenue",
      value: `₱${allTimeTotal.toFixed(2)}`,
      icon: TrendingUp,
      description: "Total lifetime revenue",
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
    },
    {
      title: "Total Transactions",
      value: transactionCount.toString(),
      icon: ShoppingCart,
      description: "All-time transactions",
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
    },
    {
      title: "Products",
      value: productCount.toString(),
      icon: IceCreamCone,
      description: "Active products",
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
