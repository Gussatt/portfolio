import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google'
import PostHogProvider from '@/components/PostHogProvider'
import './globals.css'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['500', '600', '700', '800'],
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL('https://portfolio.gussatt.com'),
  title: "Hi, I'm Gustavo",
  description: 'Currently running multiple interests and working as a Support Engineer',
  openGraph: {
    title: "Hi, I'm Gustavo",
    description: 'Currently running multiple interests and working as a Support Engineer',
    url: 'https://portfolio.gussatt.com',
    siteName: 'Gustavo Saturnino Portfolio',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: "Gustavo Saturnino Portfolio Preview",
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Hi, I'm Gustavo",
    description: 'Currently running multiple interests and working as a Support Engineer',
    images: ['/og-image.png'],
  },
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased">
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  )
}
