import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'LSVV Trainingsplanner',
  description: 'Voetbaltraining planner voor LSVV Langedijk',
  manifest: '/manifest.json',
  themeColor: '#2e7d32',
  viewport: 'width=device-width, initial-scale=1, user-scalable=no',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body className="h-full bg-gray-100 text-gray-900">
        {children}
      </body>
    </html>
  )
}
