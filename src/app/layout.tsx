import type { Metadata } from 'next'
import { Grenze_Gotisch, IBM_Plex_Sans_Condensed } from 'next/font/google'
import type { ReactNode } from 'react'

import './globals.css'

const grenze = Grenze_Gotisch({
  weight: '500',
  subsets: ['latin'],
  variable: '--font-grenze',
})

const plex = IBM_Plex_Sans_Condensed({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-plex',
})

export const metadata: Metadata = {
  title: 'sheet-maker',
  description: 'Fichas de personagem de D&D 5e.',
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${grenze.variable} ${plex.variable}`}>
      <body>{children}</body>
    </html>
  )
}
