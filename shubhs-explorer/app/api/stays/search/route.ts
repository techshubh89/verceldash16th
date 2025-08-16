import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

type StayReq = {
  city: string
  checkin: string
  checkout: string
  adults: number
  rooms: number
  providers?: string[]
}

type Hotel = {
  id: string | number
  city: string
  area: string
  name: string
  stars: number
  rating: number
  price: number
  perks: string[]
  image: string
  provider?: string
}

function normalizeHotels(raw: any[], fallbackCity: string): Hotel[] {
  return (raw || []).map((h: any, i: number) => ({
    id: h.id ?? i,
    city: h.city ?? fallbackCity,
    area: h.area ?? 'Central',
    name: h.name ?? 'Hotel',
    stars: Number(h.stars ?? 4),
    rating: Number(h.rating ?? 4.3),
    price: Number(h.price ?? 3500),
    perks: Array.isArray(h.perks) ? h.perks : ['Breakfast','Wi‑Fi'],
    image: h.image ?? 'https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=1200&auto=format&fit=crop',
    provider: h.provider,
  }))
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as StayReq
  if (!body?.city || !body?.checkin || !body?.checkout) {
    return NextResponse.json({ error: 'Missing city/checkin/checkout', hotels: [] }, { status: 400 })
  }

  const { city } = body

  // TODO: replace with real providers/scrapers server-side and merge
  const mock: Hotel[] = normalizeHotels([
    { id: 1, city, area: 'Central', name: `${city} Grand`, stars: 4, rating: 4.4, price: 3200, perks: ['Breakfast','Wi‑Fi'], image: 'https://images.unsplash.com/photo-1505691723518-36a5ac3b2d91?q=80&w=1200&auto=format&fit=crop', provider: 'mock' },
    { id: 2, city, area: 'Lakeside', name: `${city} Retreat`, stars: 3, rating: 4.1, price: 2600, perks: ['Pool','Wi‑Fi'], image: 'https://images.unsplash.com/photo-1501117716987-c8e0082a1e2a?q=80&w=1200&auto=format&fit=crop', provider: 'mock' },
    { id: 3, city, area: 'Old Town', name: `${city} Heritage`, stars: 5, rating: 4.7, price: 5400, perks: ['Breakfast','Gym','Spa'], image: 'https://images.unsplash.com/photo-1551776235-dde6d4829808?q=80&w=1200&auto=format&fit=crop', provider: 'mock' },
  ], city)

  mock.sort((a, b) => a.price - b.price)

  return NextResponse.json({ hotels: mock }, {
    headers: {
      'Cache-Control': 'public, s-maxage=180, stale-while-revalidate=60'
    }
  })
}
