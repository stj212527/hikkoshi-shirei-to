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
  title: '引っ越し司令塔 | 引越しチェックリストを自動作成【無料】',
  description: '引越し日と住所を入力するだけで、転出届・電気・ガス・銀行など20以上の手続きを期限つきで自動リスト化。登録不要・個人情報不要・完全無料の引越しタスク管理ツールです。',
  keywords: '引越しチェックリスト,引越し手続き,やることリスト,転出届,転入届,引越し準備,タスク管理,無料ツール',
  verification: {
    google: '13Zpz7EjwxbY6SkA_u-fWKH4DsaLcUFrgGWhCJzvqDs',
  },
  openGraph: {
    title: '引っ越し司令塔 | 引越しチェックリストを自動作成【無料】',
    description: '引越し日と住所を入力するだけで手続きリストを自動生成。登録不要・完全無料。',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${noto.variable} ${mono.variable}`}>
      <head>
        {/* Google Analytics GA4 */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-4KRTNT2GD9" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-4KRTNT2GD9');
            `,
          }}
        />
      </head>
      <body className="bg-paper font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  )
}
