import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { POSHeader } from '@/components/pos/pos-header'

export default async function POSLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!userData) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <POSHeader user={userData} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
