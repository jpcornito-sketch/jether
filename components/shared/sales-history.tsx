'use client'

import { useState } from 'react'
import { SaleWithItems } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { format } from 'date-fns'
import { Search, Receipt } from 'lucide-react'

interface SalesHistoryProps {
  sales: SaleWithItems[]
  showEmployee?: boolean
}

export function SalesHistory({ sales, showEmployee = false }: SalesHistoryProps) {
  const [search, setSearch] = useState('')
  const [selectedSale, setSelectedSale] = useState<SaleWithItems | null>(null)

  const filteredSales = sales.filter(sale => {
    const searchLower = search.toLowerCase()
    const employeeName = (sale.users as { full_name: string; email: string } | undefined)?.full_name?.toLowerCase() || ''
    const dateStr = format(new Date(sale.created_at), 'PPpp').toLowerCase()
    return employeeName.includes(searchLower) || dateStr.includes(searchLower)
  })

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle>Transaction History</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredSales.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Receipt className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No transactions found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    {showEmployee && <TableHead>Employee</TableHead>}
                    <TableHead>Items</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.map((sale) => (
                    <TableRow 
                      key={sale.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => setSelectedSale(sale)}
                    >
                      <TableCell>
                        {format(new Date(sale.created_at), 'PPp')}
                      </TableCell>
                      {showEmployee && (
                        <TableCell>
                          {(sale.users as { full_name: string; email: string } | undefined)?.full_name || 'Unknown'}
                        </TableCell>
                      )}
                      <TableCell>{sale.sale_items?.length || 0} item(s)</TableCell>
                      <TableCell className="text-right font-medium">
                        ₱{Number(sale.total_amount).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        ₱{Number(sale.amount_paid).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        ₱{Number(sale.change_amount).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedSale} onOpenChange={() => setSelectedSale(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
          </DialogHeader>
          {selectedSale && (
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                {format(new Date(selectedSale.created_at), 'PPpp')}
              </div>
              
              <div className="border rounded-lg divide-y">
                {selectedSale.sale_items?.map((item) => (
                  <div key={item.id} className="flex justify-between p-3">
                    <div>
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} x ₱{Number(item.unit_price).toFixed(2)}
                      </p>
                    </div>
                    <p className="font-medium">
                      ₱{Number(item.subtotal).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-4 border-t">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>₱{Number(selectedSale.total_amount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span>₱{Number(selectedSale.amount_paid).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Change</span>
                  <span className="text-primary">
                    ₱{Number(selectedSale.change_amount).toFixed(2)}
                  </span>
                </div>
              </div>

              {showEmployee && (
                <div className="pt-4 border-t text-sm text-muted-foreground">
                  Processed by: {(selectedSale.users as { full_name: string; email: string } | undefined)?.full_name || 'Unknown'}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
