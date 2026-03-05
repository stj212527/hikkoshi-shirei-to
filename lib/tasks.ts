// lib/tasks.ts
export type Phase = 'before30' | 'before14' | 'moving' | 'after30'
export type Category = 'admin' | 'postal' | 'utility' | 'finance' | 'misc'

export interface Task {
  id: string
  phase: Phase
  category: Category
  title: string
  detail: string
  deadline: string   // e.g. "引越し14日前まで"
  url?: string
  urlLabel?: string
  important: boolean
  assignee?: string
  done: boolean
}

export interface HikkoshiData {
  id: string
  moveDate: string        // YYYY-MM-DD
  fromCity: string
  toCity: string
  household: {
    withFamily: boolean
    withKids: boolean
    hasCar: boolean
  }
  tasks: Task[]
  createdAt: string
}

let _idCounter = 0
function tid() { return `t${++_idCounter}` }

export function generateTasks(data: Omit<HikkoshiData, 'id' | 'tasks' | 'createdAt'>): Task[] {
  const { household } = data
  const tasks: Task[] = []

  // ── BEFORE 30 DAYS ──────────────────────────────────────
  tasks.push({
    id: tid(), phase: 'before30', category: 'postal', important: true, done: false,
    title: '郵便転送の申請（e転居）',
    detail: '旧住所宛の郵便物を1年間無料で転送。申請から反映まで3〜7営業日かかるため早めに。',
    deadline: '引越し2週間前まで',
    url: 'https://welcometown.post.japanpost.jp/etn/',
    urlLabel: '日本郵便 e転居',
  })
  tasks.push({
    id: tid(), phase: 'before30', category: 'utility', important: true, done: false,
    title: '電気の停止・開始手続き',
    detail: '現在の電力会社に停止連絡、新住所の電力会社に開始申し込みをする。',
    deadline: '引越し1〜2週間前',
    url: 'https://www.tepco.co.jp/ep/private/proc/',
    urlLabel: '電気手続き（例：東京電力）',
  })
  tasks.push({
    id: tid(), phase: 'before30', category: 'utility', important: true, done: false,
    title: 'ガスの停止・開始手続き',
    detail: '開栓には立ち会いが必要。引越し当日〜翌日に予約を入れること。',
    deadline: '引越し1〜2週間前',
    url: 'https://www.tokyo-gas.co.jp/usegas/procedure/',
    urlLabel: 'ガス手続き（例：東京ガス）',
  })
  tasks.push({
    id: tid(), phase: 'before30', category: 'utility', important: true, done: false,
    title: '水道の停止・開始手続き',
    detail: '各自治体の水道局に連絡。開始は引越し前日〜当日でもOK。',
    deadline: '引越し1週間前',
  })
  tasks.push({
    id: tid(), phase: 'before30', category: 'utility', important: false, done: false,
    title: 'インターネット回線の移転・新規申込み',
    detail: '工事が必要な場合は1〜2ヶ月かかることも。早めの手配が重要。',
    deadline: '引越し1ヶ月前',
  })

  // ── BEFORE 14 DAYS (行政・期限あり) ───────────────────────
  tasks.push({
    id: tid(), phase: 'before14', category: 'admin', important: true, done: false,
    title: '転出届の提出（マイナポータルでオンライン可）',
    detail: '引越し前に現住所の市区町村へ転出届を提出。マイナンバーカードがあればオンライン手続き可能（全市区町村対応）。',
    deadline: '引越し前（できれば2週間前）',
    url: 'https://myna.go.jp/',
    urlLabel: 'マイナポータル',
  })
  tasks.push({
    id: tid(), phase: 'before14', category: 'admin', important: true, done: false,
    title: '転入届の提出（引越し後14日以内・法定義務）',
    detail: '新住所の市区町村役場へ転入届を提出。遅れると5万円以下の過料の可能性あり（住民基本台帳法）。転出証明書が必要。',
    deadline: '⚠️ 引越し後14日以内（法定義務）',
    url: 'https://myna.go.jp/',
    urlLabel: 'マイナポータル（転入予約）',
  })
  tasks.push({
    id: tid(), phase: 'before14', category: 'admin', important: true, done: false,
    title: '運転免許証の住所変更',
    detail: '新住所の警察署・運転免許センターで手続き。転入届後に行う。',
    deadline: '転入届後なるべく早めに',
    url: 'https://www.npa.go.jp/bureau/traffic/license/change.html',
    urlLabel: '警察庁・免許変更',
  })

  if (household.hasCar) {
    tasks.push({
      id: tid(), phase: 'before14', category: 'admin', important: true, done: false,
      title: '車庫証明の取得（車あり）',
      detail: '新住所から2km以内に駐車場を確保し、警察署で手続き。引越し後15日以内に車検証の住所変更も必要。',
      deadline: '引越し後15日以内',
    })
  }

  // ── MOVING DAY ──────────────────────────────────────────
  tasks.push({
    id: tid(), phase: 'moving', category: 'utility', important: true, done: false,
    title: 'ガス開栓の立ち会い',
    detail: 'ガス会社の作業員が来宅して開栓。事前に予約した日時に必ず在宅する。',
    deadline: '引越し当日〜翌日',
  })
  tasks.push({
    id: tid(), phase: 'moving', category: 'misc', important: false, done: false,
    title: '旧住所の最終確認・掃除',
    detail: '忘れ物チェック、原状回復、鍵の返却。',
    deadline: '引越し当日',
  })

  // ── AFTER 30 DAYS ───────────────────────────────────────
  tasks.push({
    id: tid(), phase: 'after30', category: 'finance', important: true, done: false,
    title: '銀行口座の住所変更',
    detail: '各銀行のネットバンキングまたは窓口で変更。クレジットカードも忘れずに。',
    deadline: '引越し後1ヶ月以内',
  })
  tasks.push({
    id: tid(), phase: 'after30', category: 'finance', important: false, done: false,
    title: '生命保険・損害保険の住所変更',
    detail: '保険証券に記載の住所変更。各保険会社のWebまたは電話で。',
    deadline: '引越し後1ヶ月以内',
  })
  tasks.push({
    id: tid(), phase: 'after30', category: 'misc', important: false, done: false,
    title: 'ネット通販・会員サービスの住所変更',
    detail: 'Amazon・楽天・各種サブスクの配送先住所を変更する。',
    deadline: '引越し後なるべく早めに',
  })
  tasks.push({
    id: tid(), phase: 'after30', category: 'misc', important: false, done: false,
    title: 'マイナンバーカードの住所変更',
    detail: '転入届提出後、市区町村窓口でカード記載の住所を変更（無料）。',
    deadline: '転入届後なるべく早めに',
    url: 'https://myna.go.jp/',
    urlLabel: 'マイナポータル',
  })

  if (household.withKids) {
    tasks.push({
      id: tid(), phase: 'after30', category: 'admin', important: true, done: false,
      title: '学校の転校手続き（子どもあり）',
      detail: '在学証明書・転学証明書を取得し、新住所の学校に転入学届を提出。',
      deadline: '転入届後なるべく早めに',
    })
  }

  if (household.withFamily) {
    tasks.push({
      id: tid(), phase: 'after30', category: 'misc', important: false, done: false,
      title: '家族全員分の各種手続き確認',
      detail: '家族カードや保険など、同居家族全員分の住所変更を確認する。',
      deadline: '引越し後1ヶ月以内',
    })
  }

  tasks.push({
    id: tid(), phase: 'after30', category: 'admin', important: false, done: false,
    title: '国民健康保険の切り替え（該当者）',
    detail: '国民健康保険加入の場合、旧住所での脱退と新住所での加入手続きが必要。',
    deadline: '引越し後14日以内（法定）',
  })

  return tasks
}

export const PHASE_LABELS: Record<Phase, string> = {
  before30: '引越し1ヶ月前〜',
  before14: '引越し2週間前〜当日',
  moving:   '引越し当日',
  after30:  '引越し後',
}

export const CATEGORY_LABELS: Record<Category, string> = {
  admin:   '行政手続き',
  postal:  '郵便',
  utility: 'ライフライン',
  finance: '金融・保険',
  misc:    'その他',
}

export const CATEGORY_COLORS: Record<Category, string> = {
  admin:   'bg-blue-100 text-blue-700',
  postal:  'bg-orange-100 text-orange-700',
  utility: 'bg-yellow-100 text-yellow-700',
  finance: 'bg-green-100 text-green-700',
  misc:    'bg-gray-100 text-gray-600',
}
