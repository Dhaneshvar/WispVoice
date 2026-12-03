# WispVoice — Project Steering

## What this project is
WispVoice is an accessibility-first AAC (Augmentative and Alternative Communication) platform for people with limited speech or motor ability. Users communicate through symbol boards, freehand drawing, and completely hands-free face/blink control (GhostCam).

## Repository structure
```
speakEasy/
├── Backend/        # Python Flask API — AI gateway + emergency WhatsApp alerts
├── Frontend/       # React 18 + TypeScript + Vite — the AAC web app
├── assets/         # Brand assets (logos, GIF)
├── .kiro/          # Kiro IDE configuration (steering, hooks)
└── readme.md
```

## Tech stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Radix UI, MediaPipe Tasks Vision, i18next (8 languages)
- **Backend**: Python 3, Flask, Flask-CORS, requests, python-dotenv
- **AI providers**: Azure OpenAI, Google Gemini, Grok/xAI (switchable via `AI_PROVIDER` env var)
- **Notifications**: Twilio WhatsApp API for caregiver emergency alerts

## Key features
1. **Spellboard** — AAC symbol boards (.obz format), AI sentence completion
2. **SketchSpell** — draw → AI identifies → build sentence
3. **GhostCam** — nose pointer + blink-to-click via MediaPipe FaceLandmarker (browser-only, no server)
4. **Emergency button** — siren + WhatsApp alert to caregiver

## Coding conventions
- All React components use TypeScript with strict types
- Tailwind for styling; dark-mode uses `dark:` prefix with `.dark` on `<html>`
- Flask routes return `{"success": bool, "result": ...}` JSON
- API keys never reach the browser — all in `Backend/.env`
- No global state manager; local `useState` per component
