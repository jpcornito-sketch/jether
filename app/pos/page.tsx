import { createClient } from '@/lib/supabase/server'
import { POSInterface } from '@/components/pos/pos-interface'

export default async function POSPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('is_available', true)
    .order('name', { ascending: true })

  return <POSInterface products={products || []} userId={user?.id || ''} />
}
