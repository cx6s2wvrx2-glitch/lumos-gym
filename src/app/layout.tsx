import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin', 'greek'] })

export const metadata: Metadata = {
  title: 'LUMOS GYM — Personal Training Studio',
  description: 'Small group personal training studio. Κλείσε τις σταθερές εβδομαδιαίες ώρες προπόνησής σου.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el">
      <body className={`${inter.className} bg-[#0A0A0A] text-[#F5F5F5] antialiased`}>
        {children}
      </body>
    </html>
  )
}
