# 引っ越し司令塔

手続き漏れをゼロに。60秒入力 → タスクリスト生成 → URL共有。

## 機能

- **60秒入力フロー** — 引越し日・住所・世帯構成を入力
- **タスクリスト自動生成** — 世帯構成に応じた手続きを期限付きで生成
- **URL共有** — 同じURLで家族と共有・担当者割り当て・チェック管理
- **データ保存** — ブラウザのlocalStorageに保存（サーバー不要）

## ローカル開発

```bash
npm install
npm run dev
```

## Vercelへのデプロイ（5分で公開）

### 方法1: GitHub経由（推奨）

1. このフォルダをGitHubにpush
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   gh repo create hikkoshi-shirei-to --public --push
   ```

2. [vercel.com](https://vercel.com) にアクセス
3. "Add New Project" → GitHubリポジトリを選択
4. そのまま "Deploy" をクリック → **完了！**

### 方法2: Vercel CLI

```bash
npm install -g vercel
vercel
```

## 技術スタック

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **localStorage** (バックエンド不要)

## カスタマイズ

### タスクを追加・変更する

`lib/tasks.ts` の `generateTasks()` 関数を編集してください。

### デザインを変更する

`tailwind.config.ts` のカラーパレットと `app/globals.css` を編集してください。

### バックエンドを追加する（将来）

現在はlocalStorageのみですが、URLシェア時にサーバー側で保存するには：
- `app/api/tasks/route.ts` にAPI Routeを追加
- Vercel KVやPlanetScaleなどと連携

## ライセンス

MIT
