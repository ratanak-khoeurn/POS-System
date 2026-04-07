import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'POS System',
  description: 'Professional Point of Sale System',
  generator: 'Next.js',
  icons: {
    icon: [
      {
        url: '/r-logo.jpg',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/my-logo.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/my-logo.png',
        type: 'image/svg+xml',
      },
    ],
    apple: '/my-logo.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
