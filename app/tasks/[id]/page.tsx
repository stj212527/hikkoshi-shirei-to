'use client'
// app/tasks/[id]/page.tsx
import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  loadData, updateData,
} from '@/lib/storage'
import {
  PHASE_LABELS, CATEGORY_LABELS, CATEGORY_COLORS,
  type HikkoshiData, type Task, type Phase,
} from '@/lib/tasks'

const PHASES: Phase[] = ['before30', 'before14', 'moving', 'after30']

export default function TasksPage() {
  const params = useParams()
  const id = params.id as string

  const [data, setData] = useState<HikkoshiData | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [copied, setCopied] = useState(false)
  const [editingAssignee, setEditingAssignee] = useState<string | null>(null)
  const [assigneeInput, setAssigneeInput] = useState('')
  const [filterPhase, setFilterPhase] = useState<Phase | 'all'>('all')

  useEffect(() => {
    const d = loadData(id)
    if (!d) setNotFound(true)
    else setData(d)
  }, [id])

  const refresh = useCallback(() => {
    setData(loadData(id))
  }, [id])

  function toggleDone(taskId: string) {
    updateData(id, d => ({
      ...d,
      tasks: d.tasks.map(t => t.id === taskId ? { ...t, done: !t.done } : t),
    }))
    refresh()
  }

  function setAssignee(taskId: string, name: string) {
    updateData(id, d => ({
      ...d,
      tasks: d.tasks.map(t => t.id === taskId ? { ...t, assignee: name.trim() || undefined } : t),
    }))
    setEditingAssignee(null)
    refresh()
  }

  function copyLink() {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (notFound) return (
    <main className="min-h-screen flex flex-col items-center justify-center px-5 text-center">
      <p className="text-4xl mb-4">🏠</p>
      <h1 className="text-xl font-bold mb-2">タスクリストが見つかりません</h1>
      <p className="text-muted text-sm mb-6">このURLのデータはこのブラウザには保存されていません。<br/>作成したブラウザでアクセスするか、新しく作成してください。</p>
      <Link href="/" className="btn-primary">新しく作成する →</Link>
    </main>
  )

  if (!data) return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-muted font-mono text-sm animate-pulse">読み込み中...</div>
    </main>
  )

  const tasks = filterPhase === 'all' ? data.tasks : data.tasks.filter(t => t.phase === filterPhase)
  const doneCount = data.tasks.filter(t => t.done).length
  const totalCount = data.tasks.length
  const pct = Math.round((doneCount / totalCount) * 100)

  const moveDate = new Date(data.moveDate + 'T00:00:00')
  const moveDateStr = moveDate.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })
  const daysLeft = Math.ceil((moveDate.getTime() - Date.now()) / 86400000)

  return (
    <main className="min-h-screen pb-20">
      {/* Header */}
      <header className="border-b border-ink/10 bg-white/70 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center justify-between gap-3">
          <Link href="/" className="font-mono text-[11px] tracking-[3px] text-brand-500 font-medium uppercase hover:opacity-70 transition-opacity">
            引っ越し司令塔
          </Link>
          <button
            onClick={copyLink}
            className={`flex items-center gap-2 text-sm font-medium px-4 py-2 border rounded-sm transition-all duration-200
              ${copied
                ? 'bg-green-600 border-green-600 text-white'
                : 'bg-white border-ink/20 text-ink hover:border-ink/40'
              }`}
          >
            <span>{copied ? '✓' : '🔗'}</span>
            <span>{copied ? 'コピーしました' : 'URLを共有'}</span>
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-5">
        {/* Hero */}
        <div className="pt-8 pb-6 animate-fade-up">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-black tracking-tight">
                {data.fromCity} → {data.toCity}
              </h1>
              <p className="text-muted text-sm mt-1">
                {moveDateStr}
                {daysLeft > 0
                  ? <span className="ml-2 text-brand-500 font-bold">あと{daysLeft}日</span>
                  : daysLeft === 0
                    ? <span className="ml-2 text-brand-500 font-bold">今日！</span>
                    : <span className="ml-2 text-muted">{Math.abs(daysLeft)}日前</span>
                }
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-black text-brand-500">{pct}%</div>
              <div className="text-xs text-muted">{doneCount}/{totalCount} 完了</div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4 h-1.5 bg-ink/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Phase filter */}
        <div className="flex gap-2 flex-wrap mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          {(['all', ...PHASES] as const).map(p => (
            <button
              key={p}
              onClick={() => setFilterPhase(p)}
              className={`text-xs px-3 py-1.5 rounded-sm border transition-all duration-150 font-medium
                ${filterPhase === p
                  ? 'bg-ink text-white border-ink'
                  : 'bg-white border-ink/15 text-ink hover:border-ink/30'
                }`}
            >
              {p === 'all' ? 'すべて' : PHASE_LABELS[p]}
            </button>
          ))}
        </div>

        {/* Task groups */}
        <div className="space-y-8 stagger">
          {PHASES.filter(ph => filterPhase === 'all' || ph === filterPhase).map(phase => {
            const phaseTasks = tasks.filter(t => t.phase === phase)
            if (phaseTasks.length === 0) return null
            const phaseDone = phaseTasks.filter(t => t.done).length
            return (
              <section key={phase} className="animate-fade-up">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-mono text-[11px] tracking-[2px] uppercase text-muted">
                    {PHASE_LABELS[phase]}
                  </h2>
                  <span className="font-mono text-[11px] text-muted">{phaseDone}/{phaseTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {phaseTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggle={() => toggleDone(task.id)}
                      editingAssignee={editingAssignee}
                      assigneeInput={assigneeInput}
                      setEditingAssignee={setEditingAssignee}
                      setAssigneeInput={setAssigneeInput}
                      onSetAssignee={(name) => setAssignee(task.id, name)}
                    />
                  ))}
                </div>
              </section>
            )
          })}
        </div>

        {/* All done state */}
        {pct === 100 && (
          <div className="mt-12 text-center animate-fade-up">
            <div className="text-5xl mb-3">🎉</div>
            <h2 className="text-xl font-black">すべての手続きが完了しました！</h2>
            <p className="text-muted text-sm mt-2">新生活をお楽しみください。</p>
          </div>
        )}
      </div>
    </main>
  )
}

// ── TaskCard component ───────────────────────────────────────

interface TaskCardProps {
  task: Task
  onToggle: () => void
  editingAssignee: string | null
  assigneeInput: string
  setEditingAssignee: (id: string | null) => void
  setAssigneeInput: (v: string) => void
  onSetAssignee: (name: string) => void
}

function TaskCard({
  task, onToggle,
  editingAssignee, assigneeInput,
  setEditingAssignee, setAssigneeInput, onSetAssignee,
}: TaskCardProps) {
  const [expanded, setExpanded] = useState(false)
  const isEditing = editingAssignee === task.id

  return (
    <div className={`card overflow-hidden transition-all duration-200
      ${task.done ? 'opacity-60' : ''}
      ${task.important && !task.done ? 'border-l-2 border-l-brand-500' : ''}
    `}>
      <div className="flex items-start gap-3 p-4">
        {/* Checkbox */}
        <button
          onClick={onToggle}
          className={`flex-shrink-0 w-5 h-5 mt-0.5 rounded-sm border-2 flex items-center justify-center
            transition-all duration-150
            ${task.done
              ? 'bg-brand-500 border-brand-500'
              : 'border-ink/25 hover:border-brand-500'
            }`}
        >
          {task.done && <span className="text-white text-xs font-bold leading-none">✓</span>}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className={`text-sm font-bold text-left leading-snug transition-colors
                ${task.done ? 'line-through text-muted' : 'text-ink hover:text-brand-500'}`}
            >
              {task.title}
              {task.important && !task.done && (
                <span className="ml-1.5 text-brand-500 text-xs">★</span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {/* Category */}
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-sm ${CATEGORY_COLORS[task.category]}`}>
              {CATEGORY_LABELS[task.category]}
            </span>
            {/* Deadline */}
            <span className="text-[11px] text-muted">{task.deadline}</span>
          </div>

          {/* Expanded detail */}
          {expanded && (
            <div className="mt-3 pt-3 border-t border-ink/8 animate-fade-in">
              <p className="text-sm text-muted leading-relaxed">{task.detail}</p>
              {task.url && (
                <a
                  href={task.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-3 text-xs font-medium text-brand-500
                    hover:text-brand-600 border border-brand-500/30 rounded-sm px-3 py-1.5
                    hover:bg-brand-50 transition-colors"
                >
                  <span>🔗</span>
                  <span>{task.urlLabel ?? '公式サイトへ'}</span>
                </a>
              )}

              {/* Assignee */}
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[10px] font-mono text-muted uppercase tracking-wider">担当</span>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <input
                      autoFocus
                      value={assigneeInput}
                      onChange={e => setAssigneeInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') onSetAssignee(assigneeInput)
                        if (e.key === 'Escape') setEditingAssignee(null)
                      }}
                      placeholder="名前を入力"
                      className="text-sm border border-ink/20 rounded-sm px-2.5 py-1 w-28
                        focus:outline-none focus:border-brand-500 bg-white"
                    />
                    <button onClick={() => onSetAssignee(assigneeInput)} className="text-xs text-brand-500 font-bold">保存</button>
                    <button onClick={() => setEditingAssignee(null)} className="text-xs text-muted">✕</button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setEditingAssignee(task.id)
                      setAssigneeInput(task.assignee ?? '')
                    }}
                    className={`text-sm px-2.5 py-0.5 rounded-sm border transition-colors
                      ${task.assignee
                        ? 'border-ink/20 text-ink font-medium bg-paper2'
                        : 'border-dashed border-ink/20 text-muted hover:border-ink/40'
                      }`}
                  >
                    {task.assignee ?? '+ 担当者を割り当て'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex-shrink-0 text-muted/50 hover:text-muted transition-colors text-xs mt-0.5"
        >
          {expanded ? '▲' : '▼'}
        </button>
      </div>
    </div>
  )
}
