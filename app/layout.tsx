import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import './globals.css'
import Link from 'next/link'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Bolt Farm Sales Coach',
  description: 'Every call. Coached.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`}>
      <body>
        <header style={{ backgroundColor: 'var(--color-forest)' }} className="relative overflow-hidden">
          {/* Wood grain texture overlay */}
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: `repeating-linear-gradient(
              90deg,
              transparent,
              transparent 2px,
              rgba(255,255,255,0.03) 2px,
              rgba(255,255,255,0.03) 4px
            ), repeating-linear-gradient(
              0deg,
              transparent,
              transparent 20px,
              rgba(255,255,255,0.02) 20px,
              rgba(255,255,255,0.02) 21px
            )`
          }} />
          <div className="relative max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                Bolt Farm Sales Coach
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--color-amber)' }}>Every call. Coached.</p>
            </div>
            <nav className="flex gap-6">
              <Link href="/" className="text-sm text-white/70 hover:text-white transition-colors">Grade a Call</Link>
              <Link href="/team" className="text-sm text-white/70 hover:text-white transition-colors">Team</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-6 py-10">
          {children}
        </main>
      </body>
    </html>
  )
}
