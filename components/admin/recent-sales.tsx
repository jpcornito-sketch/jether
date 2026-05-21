import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SaleWithItems } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'

interface RecentSalesProps {
  sales: SaleWithItems[]
}

export function RecentSales({ sales }: RecentSalesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Sales</CardTitle>
        <p className="text-sm text-muted-foreground">Latest transactions</p>
      </CardHeader>
      <CardContent>
        {sales.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No sales yet</p>
        ) : (
          <div className="space-y-4">
            {sales.map((sale) => (
              <div 
                key={sale.id} 
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
              >
                <div>
                  <p className="font-medium">
                    {sale.sale_items?.length || 0} item(s)
                  </p>
                  <p className="text-sm text-muted-foreground">
                    by {(sale.users as { full_name: string } | undefined)?.full_name || 'Unknown'} • {formatDistanceToNow(new Date(sale.created_at), { addSuffix: true })}
                  </p>
                </div>
                <p className="text-lg font-bold text-primary">
                  ₱{Number(sale.total_amount).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
