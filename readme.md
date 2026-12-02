# WispVoice GhostCursor AAC

WispVoice is an accessibility-first AAC application for Open Board Format communication boards, drawing-based expression, AI sentence assistance, speech output, and hands-free facial interaction.

![WispVoice](Frontend/public/wispvoice-banner.svg)

**WispVoice — communicate your way.**

## Complete user flow

1. The app opens on GhostCam.
2. GhostCam guides the user through camera access, face positioning, nose-pointer movement, eye movement, and blink-click calibration.
3. The user completes calibration or selects Skip for demo.
4. The app opens Spellboard with the existing AAC board workflow.
5. Spellboard shows a square GhostCam corner dock. After permission is granted, the dock automatically attaches the live camera preview.
6. The dock can be expanded, minimized, pinned to four corners, or dragged by its header.
7. The user selects symbols from a board, draws in SketchSpell, or uses GhostCam input.
8. AI suggestions update as words are added. The user chooses a suggestion and can speak it aloud.
9. SketchSpell remains available in the Spellboard sidebar and includes a larger canvas with Undo, Redo, Clear, and Analyze controls.

## Modes

- Spellboard: AAC boards using `.obf` and `.obz` files. Users can upload board sets, choose symbols, build phrases, view AI suggestions, speak, and review history.
- GhostCam: local browser face landmarks, nose/head pointer guidance, intentional blink selection, and long-blink confirmation.
- SketchSpell: draw an object such as a ball or bat, send it for AI identification, confirm the recognized word, and use it in communication.

## GhostCam corner dock

The GhostCam dock is intentionally separate from the board so it does not consume board space. It supports:

- Automatic camera connection after permission is granted
- Camera ON/OFF state
- Start and Pause controls
- Square face preview
- Expand and Minimize controls
- Pinning to top-left, top-right, bottom-left, or bottom-right
- Dragging the expanded header to a custom screen position
- Quick access to SketchSpell

If a browser permission is granted but the preview is paused, press Start camera in the dock to reconnect the stream.

## GhostCam calibration

## Native nose cursor (Windows demo)

Browser landmark detection cannot move the operating-system cursor by itself. The optional Python controller in `Backend/ghost_cursor.py` bridges that gap:

```powershell
cd Backend
pip install -r requirements.txt
python ghost_cursor.py
```

It uses MediaPipe Face Mesh landmark 4 as the nose anchor, maps calibrated head movement to the screen, smooths motion, and triggers one left click only after a deliberate short blink. Press `C` to recalibrate the neutral head position and `Esc` to stop. Keep the browser GhostCam preview paused while running this native controller because Windows normally allows only one application to own the webcam at a time.

The onboarding wizard includes camera check, face scan, nose-pointer calibration, eye-movement calibration, and blink-click practice. Natural mode works without face paint. Optional neon face paint is only a Halloween presentation layer and is not required. Use only products labeled for skin and never use products near the eyes unless explicitly intended for that area.

## AI providers

The backend uses a provider-neutral gateway. Watsonx is not required. Supported options are Azure OpenAI, Gemini, and OpenAI-compatible providers such as Grok.

```env
AI_PROVIDER=azure
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
AZURE_OPENAI_API_KEY=your-key
AZURE_OPENAI_DEPLOYMENT=your-deployment
AZURE_OPENAI_API_VERSION=2024-10-21
```

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-2.5-flash
```

```env
AI_PROVIDER=openai_compatible
OPENAI_COMPATIBLE_URL=https://api.x.ai/v1/chat/completions
OPENAI_COMPATIBLE_API_KEY=your-key
OPENAI_COMPATIBLE_MODEL=grok-4-fast-reasoning
```

Keep credentials in backend environment variables only.

## Run locally

```bash
cd Frontend
npm install
npm run dev
```

```bash
cd Backend
pip install -r requirements.txt
python main.py
```

Camera access requires localhost or HTTPS. Browser speech uses the Web Speech API. Build the frontend with `npm run build`.

## Privacy and safety

- Face landmark processing runs in the browser.
- Camera access is user-controlled and can be paused.
- Keyboard, mouse, and touch remain available as fallbacks.
- AI suggestions do not replace the user's original input automatically.
- Caregiver calls and external messages should require explicit confirmation.

## Technology stack

- React, TypeScript, and Vite
- Tailwind CSS and Framer Motion
- MediaPipe Face Landmarker
- Open Board Format `.obf` / `.obz` parser
- Flask and Flask-CORS backend
- Requests and python-dotenv
- Azure OpenAI, Gemini, or OpenAI-compatible AI APIs
- Browser Speech Synthesis API
- Progressive Web App service worker

The backend dependencies are listed in `Backend/requirements.txt`.
