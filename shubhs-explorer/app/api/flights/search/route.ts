import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

type FlightReq = {
  from: string
  to: string
  departISO: string
  returnISO?: string
  pax: number
  cabin?: string
}

function normalizeFlights(raw: any): Array<{
  id: string
  airline: string
  from: string
  to: string
  depart: string
  arrive: string
  duration: number
  stops: number
  bag: string
  price: number
}> {
  const out: any[] = []
  const itineraries = raw?.data?.itineraries || raw?.itineraries || raw?.results || []
  for (const it of itineraries) {
    const leg = it.legs?.[0] || it.outbound || it
    const price = Number(it.price?.raw ?? it.price ?? it.itineraryPricing?.[0]?.price?.amount ?? 0)
    const airline = (leg?.carriers?.marketing?.[0]?.name) || leg?.carrierName || 'Carrier'
    const from = leg?.origin?.id || leg?.origin?.displayCode || leg?.origin || 'ORG'
    const to = leg?.destination?.id || leg?.destination?.displayCode || leg?.destination || 'DST'
    const depart = (leg?.departure ?? leg?.departureTime ?? '').slice(11,16) || '06:00'
    const arrive = (leg?.arrival ?? leg?.arrivalTime ?? '').slice(11,16) || '08:00'
    const duration = Number(leg?.durationInMinutes ?? leg?.duration ?? 120)
    const stops = Number(leg?.stopCount ?? (Array.isArray(leg?.stops) ? leg.stops.length : 0))
    const bag = it?.baggage?.included?.[0]?.weight ? `${it.baggage.included[0].weight}kg` : '15kg'
    out.push({
      id: it.id || leg?.id || `${from}-${to}-${depart}`,
      airline, from, to, depart, arrive, duration, stops, bag,
      price: Number.isFinite(price) && price > 0 ? price : 9999
    })
  }
  return out
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as FlightReq
  const url = process.env.SKY_API_URL
  const key = process.env.SKY_RAPIDAPI_KEY
  const host = process.env.SKY_RAPIDAPI_HOST

  if (!url || !key || !host) {
    return NextResponse.json({ error: 'Skyscanner env not set', flights: [] }, { status: 500 })
  }

  // Adjust payload to your provider's expected schema if needed
  const payload: any = {
    fromEntityId: body.from,
    toEntityId: body.to,
    market: 'IN',
    locale: 'en-IN',
    currency: 'INR',
    adults: Math.max(1, body.pax),
    cabinClass: (body.cabin || 'economy').toLowerCase(),
    date: body.departISO,
    returnDate: body.returnISO || undefined
  }

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-RapidAPI-Key': key,
      'X-RapidAPI-Host': host,
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
  })

  if (!resp.ok) {
    const text = await resp.text()
    return NextResponse.json({ error: `Skyscanner error: ${text}`, flights: [] }, { status: 502 })
  }

  const raw = await resp.json()
  const flights = normalizeFlights(raw)
  return NextResponse.json({ flights })
}
