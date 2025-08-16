'use client'
import React, { useMemo, useState, useEffect } from 'react'

type Flight = { id:string; airline:string; from:string; to:string; depart:string; arrive:string; duration:number; stops:number; bag:string; price:number }
type Hotel = { id:string|number; city:string; area:string; name:string; stars:number; rating:number; price:number; perks:string[]; image:string; provider?:string }

function formatINR(n:number) {
  try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0}).format(n) } catch { return `₹${n}` }
}

const bannerImg = "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=2400&auto=format&fit=crop";
const curatedCollections = [
  { key: 'hills', title: 'Hills & Treks', items: [
    { city: 'Manali', img: 'https://images.unsplash.com/photo-1524499982521-1ffd58dd89ea?q=80&w=1200&auto=format&fit=crop' },
    { city: 'Leh', img: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1200&auto=format&fit=crop' },
    { city: 'Kasol', img: 'https://images.unsplash.com/photo-1591377482228-4f7f2fcdf7d3?q=80&w=1200&auto=format&fit=crop' },
    { city: 'Nainital', img: 'https://images.unsplash.com/photo-1625000055946-5fd613d9f2a1?q=80&w=1200&auto=format&fit=crop' },
  ]},
  { key: 'beach', title: 'Beach Breaks', items: [
    { city: 'Goa', img: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=1200&auto=format&fit=crop' },
    { city: 'Gokarna', img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200&auto=format&fit=crop' },
    { city: 'Kochi', img: 'https://images.unsplash.com/photo-1544551763-7efbe0b4d83f?q=80&w=1200&auto=format&fit=crop' },
    { city: 'Andaman', img: 'https://images.unsplash.com/photo-1544085311-11a028465b03?q=80&w=1200&auto=format&fit=crop' },
  ]},
  { key: 'intl', title: 'International under ₹30k (flight)', items: [
    { city: 'Kathmandu', img: 'https://images.unsplash.com/photo-1553428753-9b2de8bfb32b?q=80&w=1200&auto=format&fit=crop' },
    { city: 'Colombo', img: 'https://images.unsplash.com/photo-1520256862855-398228c41684?q=80&w=1200&auto=format&fit=crop' },
    { city: 'Bangkok', img: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?q=80&w=1200&auto=format&fit=crop' },
    { city: 'Dubai', img: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?q=80&w=1200&auto=format&fit=crop' },
  ]},
]

const hubs = [
  { code: 'DEL', name: 'New Delhi' },
  { code: 'BOM', name: 'Mumbai' },
  { code: 'BLR', name: 'Bengaluru' },
  { code: 'CCU', name: 'Kolkata' },
]

const mockFlights: Flight[] = [
  { id: 'AI201', airline: 'Air India', from: 'DEL', to: 'GOI', depart: '06:10', arrive: '08:45', duration: 155, stops: 0, bag: '15kg', price: 5699 },
  { id: '6E345', airline: 'IndiGo', from: 'DEL', to: 'GOI', depart: '09:20', arrive: '11:50', duration: 150, stops: 0, bag: '15kg', price: 4899 },
  { id: 'UK801', airline: 'Vistara', from: 'DEL', to: 'GOI', depart: '18:45', arrive: '21:15', duration: 150, stops: 0, bag: '15kg', price: 7099 },
  { id: '6E777', airline: 'IndiGo', from: 'DEL', to: 'IXL', depart: '07:35', arrive: '10:15', duration: 160, stops: 0, bag: '15kg', price: 9999 },
  { id: 'AI405', airline: 'Air India', from: 'DEL', to: 'DXB', depart: '02:30', arrive: '05:10', duration: 220, stops: 0, bag: '25kg', price: 27999 },
]

const mockHotels: Hotel[] = [
  { id: 1, city: 'Goa', area: 'Candolim', name: 'Seabreeze Resort', stars: 4, rating: 4.3, price: 3499, perks: ['Breakfast', 'Pool', 'Near Beach'], image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=1200&auto=format&fit=crop' },
  { id: 2, city: 'Leh', area: 'Main Bazaar', name: 'Himalayan Nest', stars: 4, rating: 4.5, price: 2899, perks: ['Breakfast', 'Mountain View'], image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1200&auto=format&fit=crop' },
  { id: 3, city: 'Dubai', area: 'Deira', name: 'Urban Luxe', stars: 5, rating: 4.7, price: 8999, perks: ['Breakfast', 'Gym', 'Spa'], image: 'https://images.unsplash.com/photo-1559599238-24d0d00c8634?q=80&w=1200&auto=format&fit=crop' },
  { id: 4, city: 'Goa', area: 'Anjuna', name: 'Palm Cove', stars: 3, rating: 4.1, price: 2299, perks: ['Pool', 'Wi‑Fi'], image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=1200&auto=format&fit=crop' },
]

const POIS: Record<string, string[]> = {
  Goa: ['Calangute Beach','Baga Beach','Fort Aguada','Dudhsagar Falls','Candolim','Anjuna Flea Market','Chapora Fort','Basilica of Bom Jesus'],
  Manali: ['Hadimba Temple','Solang Valley','Rohtang Pass','Old Manali','Jogini Falls','Mall Road'],
  Leh: ['Shanti Stupa','Leh Palace','Khardung La (day trip)','Magnetic Hill','Thiksey Monastery','Nubra Valley (overnight)'],
  Dubai: ['Burj Khalifa','Dubai Mall & Fountain','Old Dubai & Creek','Desert Safari','Marina Walk','JBR Beach'],
}

function daysBetween(a: Date|string, b: Date|string) {
  const A = new Date(a), B = new Date(b)
  if (Number.isNaN(+A) || Number.isNaN(+B)) return 1
  const d = Math.ceil((B.setHours(0,0,0,0) - A.setHours(0,0,0,0)) / (1000*3600*24))
  return Math.max(d, 1)
}

function codeFromCity(city: string) {
  const map: Record<string,string> = { Goa:'GOI', Manali:'IXC', Leh:'IXL', Nainital:'DED', Gokarna:'IXE', Kochi:'COK', Andaman:'IXZ', Kathmandu:'KTM', Colombo:'CMB', Bangkok:'BKK', Dubai:'DXB' }
  return map[city] || 'GOI'
}

export default function Page() {
  const [origin, setOrigin] = useState('DEL')
  const [dateFrom, setDateFrom] = useState<string>(new Date(Date.now() + 7*24*3600*1000).toISOString().slice(0,10))
  const [dateTo, setDateTo] = useState<string>(new Date(Date.now() + 10*24*3600*1000).toISOString().slice(0,10))
  const [budget, setBudget] = useState<number>(60000)
  const [budgetMode, setBudgetMode] = useState<'total'|'perPerson'>('total')
  const [adults, setAdults] = useState<number>(2)
  const [children, setChildren] = useState<number>(0)
  const [rooms, setRooms] = useState<number>(1)
  const [cityPicked, setCityPicked] = useState<string>('')

  const [loading, setLoading] = useState(false)
  const [flights, setFlights] = useState<Flight[]>([])
  const [hotels, setHotels] = useState<Hotel[]>([])

  const nights = useMemo(() => daysBetween(dateFrom, dateTo), [dateFrom, dateTo])
  const travellers = Math.max(1, adults + children)
  const cap = budgetMode === 'perPerson' ? budget * travellers : budget

  async function search(city?: string) {
    const dest = city || cityPicked || 'Goa'
    if (!dateFrom || !dateTo) return
    setLoading(true)
    setCityPicked(dest)

    const payload = { from: origin, to: codeFromCity(dest), departISO: dateFrom, returnISO: dateTo, pax: travellers, cabin: 'economy' }

    // Flights via server route
    try {
      const res = await fetch('/api/flights/search', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) })
      if (res.ok) {
        const data = await res.json()
        setFlights(Array.isArray(data.flights) ? data.flights : [])
      } else {
        setFlights(mockFlights.filter(f => f.from === origin && f.to === payload.to))
      }
    } catch {
      setFlights(mockFlights.filter(f => f.from === origin && f.to === payload.to))
    }

    // Stays via server route (mock now)
    try {
      const res = await fetch('/api/stays/search', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ city: dest, checkin: dateFrom, checkout: dateTo, adults, rooms, providers: ['booking','google','airbnb'] }) })
      if (res.ok) {
        const data = await res.json()
        setHotels(Array.isArray(data.hotels) ? data.hotels : [])
      } else {
        setHotels(mockHotels.filter(h => h.city.toLowerCase().includes(dest.toLowerCase())))
      }
    } catch {
      setHotels(mockHotels.filter(h => h.city.toLowerCase().includes(dest.toLowerCase())))
    }

    setLoading(false)
  }

  const combos = useMemo(() => {
    if (!flights.length || !hotels.length) return []
    const fBest = [...flights].sort((a,b)=>a.price-b.price)[0]
    const hotelSorted = [...hotels].sort((a,b)=>a.price-b.price)
    const results = hotelSorted.slice(0,6).map(h => {
      const flightTotal = fBest.price * travellers
      const stayTotal = h.price * Math.max(1, rooms) * Math.max(1, nights)
      const total = flightTotal + stayTotal
      return { flight: fBest, hotel: h, total, within: total <= cap }
    })
    return results.sort((a,b)=>a.total-b.total)
  }, [flights, hotels, budget, budgetMode, adults, children, rooms, nights])

  const trending = curatedCollections.flatMap(c => c.items).slice(0,6)

  return (
    <div className="min-h-screen">
      {/* Topbar */}
      <header className="sticky top-0 z-40 backdrop-blur bg-[#0b0f19]/70 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white/10 rounded-xl">🌐</div>
            <span className="font-extrabold tracking-tight text-xl">Shubh&apos;s <span className="text-fuchsia-400">Explorer</span></span>
            <span className="ml-2 px-2 py-0.5 rounded bg-white/10 text-xs border border-white/10">Phase‑1</span>
          </div>
          <div className="hidden md:flex flex-col items-end gap-1">
            <div className="text-xs sm:text-sm text-slate-400 italic">Travel the world with Shubh ✈️🌍</div>
            <div className="flex items-center gap-3">
              <button className="rounded-xl px-3 py-1 hover:bg-white/10">Support</button>
              <button className="rounded-xl px-3 py-1 hover:bg-white/10">My Trips</button>
              <button className="rounded-xl px-3 py-1 bg-white/10 border border-white/10">Sign in</button>
            </div>
          </div>
        </div>
      </header>

      {/* Banner */}
      <section className="relative">
        <div className="h-[42vh] sm:h-[56vh] w-full bg-cover bg-center" style={{ backgroundImage: `url(${bannerImg})` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-[#0b0f19]/40 to-transparent" />
        <div className="absolute bottom-4 left-0 right-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h1 className="text-3xl sm:text-5xl font-extrabold drop-shadow">Where to next?</h1>
              <p className="text-slate-300 mt-2">Pick dates, budget, rooms & travellers. We&apos;ll suggest destinations, flights, stays, and a ready itinerary.</p>
            </div>

            {/* Search pill */}
            <div className="rounded-3xl mt-4 bg-white/10 border border-white/10 p-4">
              <div className="grid grid-cols-1 md:grid-cols-8 gap-3">
                <div>
                  <label className="mb-1 block text-slate-200">Origin</label>
                  <select className="w-full bg-white/5 border border-white/10 rounded p-2" value={origin} onChange={e=>setOrigin(e.target.value)}>
                    {hubs.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-slate-200">From</label>
                  <input type="date" className="w-full bg-white/5 border border-white/10 rounded p-2" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-slate-200">To</label>
                  <input type="date" className="w-full bg-white/5 border border-white/10 rounded p-2" value={dateTo} onChange={e=>setDateTo(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-slate-200">Budget</label>
                  <input type="range" min={10000} max={200000} step={1000} value={budget} onChange={e=>setBudget(Number(e.target.value))} className="w-full" />
                  <div className="text-sm text-slate-300">{budgetMode==='perPerson' ? 'Per person' : 'Total'}: {formatINR(budget)}</div>
                </div>
                <div>
                  <label className="mb-1 block text-slate-200">Budget mode</label>
                  <select className="w-full bg-white/5 border border-white/10 rounded p-2" value={budgetMode} onChange={e=>setBudgetMode(e.target.value as any)}>
                    <option value="total">Total</option>
                    <option value="perPerson">Per person</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-slate-200">Adults</label>
                  <input type="number" min={1} className="w-full bg-white/5 border border-white/10 rounded p-2" value={adults} onChange={e=>setAdults(Number(e.target.value||1))} />
                </div>
                <div>
                  <label className="mb-1 block text-slate-200">Children</label>
                  <input type="number" min={0} className="w-full bg-white/5 border border-white/10 rounded p-2" value={children} onChange={e=>setChildren(Number(e.target.value||0))} />
                </div>
                <div>
                  <label className="mb-1 block text-slate-200">Rooms</label>
                  <input type="number" min={1} className="w-full bg-white/5 border border-white/10 rounded p-2" value={rooms} onChange={e=>setRooms(Number(e.target.value||1))} />
                </div>
                <div className="md:col-span-8 flex justify-end">
                  <button className="rounded-xl px-4 py-2 bg-white/10 border border-white/10 hover:bg-white/20" onClick={()=>search()}>Find trips</button>
                </div>
              </div>
              <div className="text-xs text-slate-400 mt-2">Live pricing via Skyscanner (server proxy) when configured. Airbnb via server aggregators later.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated rows */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div>
          <div className="flex items-center gap-2 mb-2"><span>🎬</span><h4 className="text-base font-semibold">Curated collections</h4></div>
          {curatedCollections.map(c => (
            <section key={c.key} className="mt-4">
              <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
                {c.items.map((it, i) => (
                  <div key={i} className="snap-start min-w-[180px] sm:min-w-[220px] rounded-2xl overflow-hidden bg-white/5 border border-white/10 cursor-pointer hover:scale-[1.01] transition" onClick={()=>{ setCityPicked(it.city); search(it.city) }}>
                    <div className="aspect-[16/9] bg-cover bg-center" style={{ backgroundImage: `url(${it.img})` }} />
                    <div className="p-3 flex items-center justify-between">
                      <div className="font-medium">{it.city}</div>
                      <span className="px-2 py-0.5 rounded-full text-xs bg-white/10 border border-white/10">Explore</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Results grid */}
        <section className="mt-6 grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-white/10">🔎</div>
              <div>
                <h3 className="text-lg font-semibold leading-tight">Best options {cityPicked ? `for ${cityPicked}` : ''}</h3>
                <p className="text-sm text-slate-400 mt-0.5">
                  {loading ? 'Fetching options…' : `Based on ${nights} night${nights>1?'s':''}, ${adults} adult${adults>1?'s':''}, ${children} child${children!==1?'ren':''}, ${rooms} room${rooms>1?'s':''} • Budget ${budgetMode==='perPerson'?'(per person)':'(total)'}: ${formatINR(budget)}${budgetMode==='perPerson' ? ` → total cap ${formatINR(cap)}` : ''}`}
                </p>
              </div>
            </div>

            {!loading && !combos.length && (
              <div className="rounded-2xl border border-white/10 p-6 text-center text-slate-300">
                No results yet. Pick a curated destination or hit <span className="font-medium">Find trips</span>.
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  {trending.map((t, i) => (
                    <button key={i} className="rounded-full px-3 py-1 bg-transparent border border-white/20 hover:bg-white/10" onClick={()=>{ setCityPicked(t.city); search(t.city) }}>{t.city}</button>
                  ))}
                </div>
              </div>
            )}

            {loading && (
              <div className="space-y-3">
                {[...Array(3)].map((_,i)=>(<div key={i} className="rounded-2xl bg-white/5 border border-white/10 p-4 h-24 animate-pulse" />))}
              </div>
            )}

            {!loading && combos.map((c, idx) => (
              <div key={idx} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="text-sm text-slate-300 mb-1">Flight + Stay combo</div>
                    <div className="text-xl font-semibold">{c.hotel.city}: {c.flight.airline} {c.flight.id} + {c.hotel.name}</div>
                    <div className="text-sm text-slate-400">{c.flight.from}→{c.flight.to} • {Math.floor(c.flight.duration/60)}h {c.flight.duration%60}m • {c.hotel.stars}★ • {nights} night{nights>1?'s':''}</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-extrabold ${c.within ? 'text-emerald-300' : 'text-rose-300'}`}>{formatINR(c.total)}</div>
                    <div className="text-xs text-slate-400">Budget {c.within ? 'fits' : 'exceeds'} ({budgetMode==='perPerson'?`${formatINR(budget)} pp`:`${formatINR(budget)} total`})</div>
                    <div className="mt-2 flex gap-2 justify-end">
                      <button className="rounded-xl px-3 py-1 bg-transparent border border-white/20 hover:bg-white/10">See flights</button>
                      <button className="rounded-xl px-3 py-1 bg-white/10 border border-white/10">See stays</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right column */}
          <div className="lg:col-span-1 space-y-4">
            {cityPicked && (() => {
              const d = Math.min(Math.max(nights, 1), 8)
              const list = POIS[cityPicked] || []
              const chunks = Array.from({ length: d }, (_, i) => ({ day: i + 1, items: list.filter((_, idx) => idx % d === i).slice(0, 3) }))
              return (
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <div className="flex items-start gap-3 mb-2"><div className="p-2 rounded-xl bg-white/10">📍</div><div><h3 className="text-lg font-semibold">Suggested {d}-day itinerary — {cityPicked}</h3><p className="text-sm text-slate-400">Auto‑curated; adjust after you pick times/hotel</p></div></div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {chunks.map(c => (
                      <div key={c.day} className="bg-white/5 rounded-xl p-3 border border-white/10">
                        <div className="font-semibold mb-2">Day {c.day}</div>
                        <ul className="text-sm text-slate-300 list-disc pl-5 space-y-1">
                          {c.items.length ? c.items.map((p,i)=><li key={i}>{p}</li>) : <li>Free day / leisure</li>}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })()}

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-start gap-3 mb-2"><div className="p-2 rounded-xl bg-white/10">🏨</div><div><h3 className="text-lg font-semibold">Stays (Hotels & Airbnb if configured)</h3><p className="text-sm text-slate-400">Backed by server aggregators/scrapers later</p></div></div>
              <div className="grid gap-3">
                {loading ? [...Array(3)].map((_,i)=><div key={i} className="h-28 w-full rounded-xl bg-white/5 border border-white/10 animate-pulse" />) :
                  hotels.slice(0,3).map(h => (
                    <div key={h.id} className="rounded-2xl overflow-hidden bg-white/5 border border-white/10">
                      <div className="aspect-[16/9] bg-cover bg-center" style={{ backgroundImage:`url(${h.image})` }} />
                      <div className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="font-medium">{h.name}</div>
                          <div className="text-amber-300">★ {h.stars}</div>
                        </div>
                        <div className="text-sm text-slate-300">{h.area}, {h.city}</div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="text-xl font-bold">{formatINR(h.price)} <span className="text-xs text-slate-400">/ night</span></div>
                          <button className="rounded-xl px-3 py-1 bg-white/10 border border-white/10">View Rooms</button>
                        </div>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-start gap-3 mb-2"><div className="p-2 rounded-xl bg-white/10">✈️</div><div><h3 className="text-lg font-semibold">Cheapest flight right now</h3><p className="text-sm text-slate-400">Pulled from results</p></div></div>
              {loading ? <div className="h-28 w-full rounded-xl bg-white/5 border border-white/10 animate-pulse" /> :
                (flights.length ? (() => { const f = [...flights].sort((a,b)=>a.price-b.price)[0]; return (
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="text-sm text-slate-300">{f.airline} <span className="text-slate-500">• {f.id}</span></div>
                      <div className="text-xl font-bold">{formatINR(f.price)}</div>
                    </div>
                    <div className="flex items-center justify-between text-slate-300 mt-1">
                      <div className="text-center"><div className="font-semibold">{f.depart}</div><div className="text-xs text-slate-400">{f.from}</div></div>
                      <div className="text-slate-400">{Math.floor(f.duration/60)}h {f.duration%60}m • {f.stops ? `${f.stops} stop` : 'non‑stop'}</div>
                      <div className="text-center"><div className="font-semibold">{f.arrive}</div><div className="text-xs text-slate-400">{f.to}</div></div>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">incl. {f.bag} bag</div>
                  </div>
                )})() : <div className="text-slate-300">Run a search to see options.</div>)
              }
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid sm:grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          <div>
            <div className="font-semibold mb-2">About</div>
            <p className="text-slate-400">Demo app inspired by Netflix UI for travel discovery. Not affiliated with MakeMyTrip or Skyscanner.</p>
          </div>
          <div>
            <div className="font-semibold mb-2">Integrations</div>
            <ul className="space-y-1 text-slate-400">
              <li>Skyscanner (flights via server proxy)</li>
              <li>Booking/Google/Airbnb (stays via server later)</li>
              <li>OpenTripMap (POIs)</li>
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2">Support</div>
            <ul className="space-y-1 text-slate-400">
              <li>Help Center</li>
              <li>Terms</li>
              <li>Privacy</li>
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2">India‑first</div>
            <p className="text-slate-400">Phase‑1 focuses on budget‑based discovery for Indian travelers.</p>
          </div>
        </div>
        <div className="text-center text-xs text-slate-500 pb-8">© {new Date().getFullYear()} Shubh&apos;s Explorer.</div>
      </footer>
    </div>
  )
}
