import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: "Shubh's Explorer",
  description: "Travel the world with Shubh",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
