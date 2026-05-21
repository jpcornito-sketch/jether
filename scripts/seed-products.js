const { config } = require('dotenv')
const { createClient } = require('@supabase/supabase-js')

config({ path: './.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and either SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

const products = [
  {
    name: 'Classic Vanilla Cone',
    description: 'Creamy vanilla ice cream served in a crunchy sugar cone.',
    price: 3.5,
    image_url: null,
    category: 'ice cream',
    is_available: true,
  },
  {
    name: 'Chocolate Fudge Cone',
    description: 'Rich chocolate ice cream with fudge swirls in a crispy cone.',
    price: 4.0,
    image_url: null,
    category: 'ice cream',
    is_available: true,
  },
  {
    name: 'Strawberry Scoop',
    description: 'Fresh strawberry ice cream with a fruity finish.',
    price: 3.75,
    image_url: null,
    category: 'ice cream',
    is_available: true,
  },
  {
    name: 'Mint Chip Delight',
    description: 'Mint ice cream loaded with chocolate chips.',
    price: 4.25,
    image_url: null,
    category: 'ice cream',
    is_available: true,
  },
  {
    name: 'Cookies & Cream Cup',
    description: 'Vanilla ice cream with crunchy chocolate cookie pieces.',
    price: 4.5,
    image_url: null,
    category: 'ice cream',
    is_available: true,
  },
  {
    name: 'Banana Split',
    description: 'Vanilla, chocolate, and strawberry ice cream with banana and toppings.',
    price: 6.5,
    image_url: null,
    category: 'ice cream',
    is_available: true,
  },
  {
    name: 'Waffle Cone Sundae',
    description: 'Two scoops of ice cream topped with chocolate sauce and whipped cream.',
    price: 5.75,
    image_url: null,
    category: 'ice cream',
    is_available: true,
  },
  {
    name: 'Pistachio Scoop',
    description: 'Smooth pistachio ice cream with roasted nut flavor.',
    price: 4.25,
    image_url: null,
    category: 'ice cream',
    is_available: true,
  },
]

async function seed() {
  const { data: existing, error: selectError, count } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true })

  if (selectError) {
    throw selectError
  }

  if (count > 0) {
    console.log('Product table already contains entries. Skipping seed.')
    return
  }

  const { data: inserted, error: insertError } = await supabase
    .from('products')
    .insert(products)
    .select()

  if (insertError) {
    throw insertError
  }

  console.log(`Inserted ${inserted.length} ice cream products.`)
}

seed().catch((error) => {
  console.error('Seed failed:', error.message || error)
  process.exit(1)
})
