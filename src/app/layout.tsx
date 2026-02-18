import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Codebase Explainer — Powered by Claude',
  description: 'Drop any GitHub repo. Claude explores it and maps the architecture in real time.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
