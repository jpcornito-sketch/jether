'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Product, CartItem } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Plus, Minus, Trash2, ShoppingCart, IceCreamCone, ImageIcon, Check, Receipt } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface POSInterfaceProps {
  products: Product[]
  userId: string
}

export function POSInterface({ products, userId }: POSInterfaceProps) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [showPayment, setShowPayment] = useState(false)
  const [amountPaid, setAmountPaid] = useState('')
  const [loading, setLoading] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)
  const [lastSale, setLastSale] = useState<{
    items: CartItem[]
    total: number
    paid: number
    change: number
  } | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const addToCart = (product: Product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.product.id === product.id)
      if (existing) {
        return prevCart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prevCart, { product, quantity: 1 }]
    })
  }

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta
          return newQty > 0 ? { ...item, quantity: newQty } : item
        }
        return item
      }).filter(item => item.quantity > 0)
    })
  }

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId))
  }

  const clearCart = () => {
    setCart([])
    setAmountPaid('')
  }

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )

  const paidAmount = parseFloat(amountPaid) || 0
  const changeAmount = paidAmount - cartTotal

  const handlePayment = async () => {
    if (paidAmount < cartTotal) {
      toast.error('Insufficient payment amount')
      return
    }

    setLoading(true)

    try {
      // Create the sale
      const { data: sale, error: saleError } = await supabase
        .from('sales')
        .insert({
          employee_id: userId,
          total_amount: cartTotal,
          amount_paid: paidAmount,
          change_amount: changeAmount,
          payment_method: 'cash',
        })
        .select()
        .single()

      if (saleError) throw saleError

      // Create sale items
      const saleItems = cart.map(item => ({
        sale_id: sale.id,
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: item.product.price,
        subtotal: item.product.price * item.quantity,
      }))

      const { error: itemsError } = await supabase
        .from('sale_items')
        .insert(saleItems)

      if (itemsError) throw itemsError

      // Store last sale for receipt
      setLastSale({
        items: [...cart],
        total: cartTotal,
        paid: paidAmount,
        change: changeAmount,
      })

      setShowPayment(false)
      setShowReceipt(true)
      clearCart()
      toast.success('Sale completed successfully!')
      router.refresh()
    } catch (error) {
      toast.error('Failed to process sale')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-[calc(100vh-73px)] flex">
      {/* Cart Sidebar */}
      <div className="w-80 lg:w-96 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold">Current Order</h2>
          </div>
          <p className="text-sm text-muted-foreground">{cart.length} item(s)</p>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Cart is empty</p>
              <p className="text-sm text-muted-foreground">Click on products to add them</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      ₱{Number(item.product.price).toFixed(2)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation()
                        updateQuantity(item.product.id, -1)
                      }}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation()
                        updateQuantity(item.product.id, 1)
                      }}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeFromCart(item.product.id)
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border space-y-4">
          <div className="flex justify-between text-lg">
            <span className="font-medium">Total</span>
            <span className="font-bold text-primary">₱{cartTotal.toFixed(2)}</span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={clearCart}
              disabled={cart.length === 0}
            >
              Clear
            </Button>
            <Button
              className="flex-1"
              onClick={() => setShowPayment(true)}
              disabled={cart.length === 0}
            >
              Pay
            </Button>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="flex-1 p-4 overflow-auto">
        <div className="mb-4">
          <h2 className="text-xl font-bold">Select Items</h2>
          <p className="text-sm text-muted-foreground">{products.length} products available</p>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <IceCreamCone className="w-16 h-16 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No products available</p>
            <p className="text-sm text-muted-foreground">Ask an admin to add products</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {products.map((product) => (
              <Card
                key={product.id}
                className="cursor-pointer hover:border-primary transition-colors overflow-hidden"
                onClick={() => addToCart(product)}
              >
                <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-10 h-10 text-muted-foreground" />
                  )}
                </div>
                <CardContent className="p-3">
                  <h3 className="font-medium text-sm truncate">{product.name}</h3>
                  <p className="text-lg font-bold text-primary">
                    ₱{Number(product.price).toFixed(2)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Payment Dialog */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Cash Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="text-center p-6 bg-primary/10 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
              <p className="text-4xl font-bold text-primary">₱{cartTotal.toFixed(2)}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount_paid">Amount Paid</Label>
              <Input
                id="amount_paid"
                type="number"
                step="0.01"
                min="0"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                placeholder="Enter amount"
                className="text-xl h-14 text-center"
                autoFocus
              />
            </div>

            {paidAmount > 0 && (
              <div className={`text-center p-4 rounded-lg ${
                changeAmount >= 0 ? 'bg-secondary' : 'bg-destructive/10'
              }`}>
                <p className="text-sm text-muted-foreground mb-1">
                  {changeAmount >= 0 ? 'Change' : 'Still needed'}
                </p>
                <p className={`text-3xl font-bold ${
                  changeAmount >= 0 ? 'text-chart-2' : 'text-destructive'
                }`}>
                  ₱{Math.abs(changeAmount).toFixed(2)}
                </p>
              </div>
            )}

            <div className="grid grid-cols-4 gap-2">
              {[5, 10, 20, 50, 100].map((amount) => (
                <Button
                  key={amount}
                  variant="outline"
                  onClick={() => setAmountPaid(amount.toString())}
                  className="h-12"
                >
                  ₱{amount}
                </Button>
              ))}
              <Button
                variant="outline"
                onClick={() => setAmountPaid(cartTotal.toFixed(2))}
                className="h-12"
              >
                Exact
              </Button>
            </div>

            <Button
              className="w-full h-12 text-lg"
              onClick={handlePayment}
              disabled={loading || changeAmount < 0}
            >
              {loading ? 'Processing...' : (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  Complete Sale
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-primary" />
              Sale Complete
            </DialogTitle>
          </DialogHeader>
          {lastSale && (
            <div className="space-y-4">
              <div className="text-center border-b border-dashed border-border pb-4">
                <div className="w-12 h-12 bg-chart-2/20 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Check className="w-6 h-6 text-chart-2" />
                </div>
                <p className="text-lg font-medium">Transaction Successful</p>
              </div>

              <div className="space-y-2">
                {lastSale.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>
                      {item.quantity}x {item.product.name}
                    </span>
                    <span>₱{(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Total</span>
                  <span className="font-medium">₱{lastSale.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Paid</span>
                  <span>₱{lastSale.paid.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Change</span>
                  <span className="text-primary">₱{lastSale.change.toFixed(2)}</span>
                </div>
              </div>

              <Button
                className="w-full"
                onClick={() => setShowReceipt(false)}
              >
                Done
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
