// app/layout.tsx
import type { Metadata } from 'next'
import { Noto_Sans_JP, DM_Mono } from 'next/font/google'
import './globals.css'

const noto = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700', '900'],
  variable: '--font-noto',
  display: 'swap',
})

const mono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: '引っ越し司令塔 — 手続き漏れをゼロに',
  description: '60秒入力で引越し手続きの全タスクを自動生成。家族とURLで共有して、漏れなく完了。',
  openGraph: {
    title: '引っ越し司令塔',
    description: '60秒で引越し手続きリストを作成。家族と共有して漏れゼロ。',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${noto.variable} ${mono.variable}`}>
      <body className="bg-paper font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  )
}
