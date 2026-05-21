import { createClient } from '@/lib/supabase/server'
import { ProductsManager } from '@/components/admin/products-manager'

export default async function ProductsPage() {
  const supabase = await createClient()

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Products</h1>
        <p className="text-muted-foreground">Manage your ice cream products</p>
      </div>

      <ProductsManager initialProducts={products || []} />
    </div>
  )
}
