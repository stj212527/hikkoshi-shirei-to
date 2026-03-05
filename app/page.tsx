'use client'
// app/page.tsx
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { v4 as uuidv4 } from 'uuid'
import { generateTasks, type HikkoshiData } from '@/lib/tasks'
import { saveData } from '@/lib/storage'

type Step = 1 | 2 | 3

export default function HomePage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [step, setStep] = useState<Step>(1)

  // Form state
  const [moveDate, setMoveDate] = useState('')
  const [fromCity, setFromCity] = useState('')
  const [toCity, setToCity] = useState('')
  const [withFamily, setWithFamily] = useState(false)
  const [withKids, setWithKids] = useState(false)
  const [hasCar, setHasCar] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  function handleSubmit() {
    const id = uuidv4().slice(0, 8)
    const tasks = generateTasks({
      moveDate, fromCity, toCity,
      household: { withFamily, withKids, hasCar },
    })
    const data: HikkoshiData = {
      id, moveDate, fromCity, toCity,
      household: { withFamily, withKids, hasCar },
      tasks,
      createdAt: new Date().toISOString(),
    }
    saveData(data)
    startTransition(() => router.push(`/tasks/${id}`))
  }

  const canProceed1 = moveDate !== '' && fromCity.trim() !== '' && toCity.trim() !== ''

  return (
    <main className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="border-b border-ink/10 bg-white/60 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-5 py-4 flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[3px] text-brand-500 font-medium uppercase">
            引っ越し司令塔
          </span>
          <span className="label-tag text-muted">Step {step} / 3</span>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-5 py-16">
        <div className="w-full max-w-lg animate-fade-up">

          {/* STEP 1 — 日程・住所 */}
          {step === 1 && (
            <div>
              <div className="mb-8">
                <p className="label-tag text-brand-500 mb-2">01 / 基本情報</p>
                <h1 className="text-3xl font-black tracking-tight leading-snug">
                  引越しの<br />日程と住所を教えてください
                </h1>
                <p className="text-muted text-sm mt-3">あとで変更できます</p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="label-tag text-muted block mb-2">引越し日</label>
                  <input
                    type="date"
                    min={today}
                    value={moveDate}
                    onChange={e => setMoveDate(e.target.value)}
                    className="w-full bg-white border border-ink/15 rounded-sm px-4 py-3
                      text-ink font-medium focus:outline-none focus:border-brand-500
                      transition-colors text-base"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-tag text-muted block mb-2">旧住所（市区町村）</label>
                    <input
                      type="text"
                      placeholder="例: 渋谷区"
                      value={fromCity}
                      onChange={e => setFromCity(e.target.value)}
                      className="w-full bg-white border border-ink/15 rounded-sm px-4 py-3
                        text-ink focus:outline-none focus:border-brand-500 transition-colors text-base"
                    />
                  </div>
                  <div>
                    <label className="label-tag text-muted block mb-2">新住所（市区町村）</label>
                    <input
                      type="text"
                      placeholder="例: 横浜市"
                      value={toCity}
                      onChange={e => setToCity(e.target.value)}
                      className="w-full bg-white border border-ink/15 rounded-sm px-4 py-3
                        text-ink focus:outline-none focus:border-brand-500 transition-colors text-base"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!canProceed1}
                className="btn-primary w-full mt-8"
              >
                次へ →
              </button>
            </div>
          )}

          {/* STEP 2 — 世帯構成 */}
          {step === 2 && (
            <div>
              <div className="mb-8">
                <p className="label-tag text-brand-500 mb-2">02 / 世帯構成</p>
                <h2 className="text-3xl font-black tracking-tight leading-snug">
                  あなたの<br />世帯を教えてください
                </h2>
                <p className="text-muted text-sm mt-3">該当するものをすべて選択</p>
              </div>

              <div className="space-y-3">
                {[
                  { key: 'withFamily', label: '家族・同居人がいる', icon: '👨‍👩‍👦', val: withFamily, set: setWithFamily },
                  { key: 'withKids',   label: '子どもがいる（転校手続きあり）', icon: '🧒', val: withKids, set: setWithKids },
                  { key: 'hasCar',     label: '車を持っている（車庫証明等あり）', icon: '🚗', val: hasCar, set: setHasCar },
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => item.set(!item.val)}
                    className={`w-full flex items-center gap-4 px-5 py-4 border rounded-sm text-left
                      transition-all duration-150 active:scale-[0.99]
                      ${item.val
                        ? 'bg-brand-500 border-brand-500 text-white'
                        : 'bg-white border-ink/15 text-ink hover:border-ink/30'
                      }`}
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <span className="font-medium text-sm">{item.label}</span>
                    <span className="ml-auto text-lg">{item.val ? '✓' : ''}</span>
                  </button>
                ))}
              </div>

              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(1)} className="btn-ghost flex-none">← 戻る</button>
                <button onClick={() => setStep(3)} className="btn-primary flex-1">次へ →</button>
              </div>
            </div>
          )}

          {/* STEP 3 — 確認 */}
          {step === 3 && (
            <div>
              <div className="mb-8">
                <p className="label-tag text-brand-500 mb-2">03 / 確認</p>
                <h2 className="text-3xl font-black tracking-tight leading-snug">
                  内容を確認して<br />タスクリストを作成
                </h2>
              </div>

              <div className="card p-5 space-y-4 mb-6">
                <div className="flex justify-between items-center border-b border-ink/8 pb-3">
                  <span className="label-tag text-muted">引越し日</span>
                  <span className="font-bold">{new Date(moveDate + 'T00:00:00').toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex justify-between items-center border-b border-ink/8 pb-3">
                  <span className="label-tag text-muted">引越し元</span>
                  <span className="font-medium">{fromCity}</span>
                </div>
                <div className="flex justify-between items-center border-b border-ink/8 pb-3">
                  <span className="label-tag text-muted">引越し先</span>
                  <span className="font-medium">{toCity}</span>
                </div>
                <div className="flex justify-between items-start pt-1">
                  <span className="label-tag text-muted">世帯構成</span>
                  <div className="text-right space-y-1">
                    {!withFamily && !withKids && !hasCar && <span className="text-sm">単身</span>}
                    {withFamily && <div className="text-sm">家族・同居人あり</div>}
                    {withKids && <div className="text-sm">子どもあり</div>}
                    {hasCar && <div className="text-sm">車あり</div>}
                  </div>
                </div>
              </div>

              <div className="bg-brand-50 border border-brand-500/20 rounded-sm px-4 py-3 mb-6">
                <p className="text-sm text-brand-700">
                  📋 この内容に基づいて <strong>{generateTasks({ moveDate, fromCity, toCity, household: { withFamily, withKids, hasCar } }).length}件</strong> の手続きタスクを生成します。
                </p>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-ghost flex-none">← 戻る</button>
                <button
                  onClick={handleSubmit}
                  disabled={isPending}
                  className="btn-primary flex-1"
                >
                  {isPending ? '生成中...' : 'タスクリストを作成 →'}
                </button>
              </div>
            </div>
          )}

          {/* Progress dots */}
          <div className="flex justify-center gap-2 mt-10">
            {([1,2,3] as Step[]).map(s => (
              <div
                key={s}
                className={`w-2 h-2 rounded-full transition-all duration-300
                  ${s === step ? 'bg-brand-500 w-5' : s < step ? 'bg-brand-500/40' : 'bg-ink/15'}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-ink/8 py-5">
        <p className="text-center text-xs text-muted font-mono">
          引っ越し司令塔 — データはブラウザにのみ保存されます
        </p>
      </footer>
    </main>
  )
}
