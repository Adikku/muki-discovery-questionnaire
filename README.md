# Muki Discovery Questionnaire

A progressive-disclosure form: one question at a time, branching from initial options, with progress and skipped-question visibility. Submissions are emailed as an attached markdown file.

## Requirements

- **Node.js 18+** (see `engines` in `package.json`)

## Setup

1. Copy `.env.local.example` to `.env.local`.
2. Set `RESEND_API_KEY` (from [resend.com](https://resend.com)) and `FORM_RECIPIENT_EMAIL` (where submissions are sent).

## Run

```bash
npm install   # use Node 18+ if install scripts failed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```
