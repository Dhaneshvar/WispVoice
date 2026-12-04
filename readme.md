# WispVoice

![WispVoice](Frontend/public/wispvoice-banner.svg)

**WispVoice — communicate your way.**

WispVoice is an accessibility-first AAC application that combines Open Board Format communication boards, contextual word discovery, SketchSpell drawing, AI sentence assistance, speech output, emergency alerts, and hands-free facial interaction.

## What WispVoice provides

- AAC Spellboard support for `.obf` and `.obz` files.
- Searchable, selectable board collections with compact visual previews.
- Contextual next-word suggestions such as `bottle → water → drink → please`.
- Nose-pointer and blink-click interaction through GhostCursor.
- SketchSpell drawing with mouse support, undo, redo, clear, and AI analysis.
- AI-assisted sentence completion using Azure OpenAI, Gemini, or Grok/xAI-compatible APIs.
- Browser speech output with speaker mute/unmute controls.
- Persistent emergency siren and caregiver WhatsApp notifications through Twilio.
- Light mode and neon Halloween night mode.

## Repository layout

WispVoice follows a two-application “Skeleton Crew” layout:

- `Frontend/` — the public React/Vite/TypeScript accessibility workspace.
- `Backend/` — the Flask/Python AI, drawing, Twilio, and optional native GhostCursor service.
- `.kiro/` — committed Kiro steering, product specifications, and implementation hook guidance.

The project is released under the MIT License. See [`LICENSE`](LICENSE), or open **Settings → About WispVoice** in the application to view the public license and source repository.

## User flow

1. Open WispVoice and enter GhostCam onboarding.
2. Allow camera access and complete face, nose, eye, and blink calibration.
3. Open Spellboard and choose an uploaded or sample board.
4. Search boards by name or symbol, for example `bed`, `water`, or `food`.
5. Select words to build a sentence. Contextual suggestions appear above the main grid.
6. Use SketchSpell when drawing is easier than selecting a symbol.
7. Review AI sentence suggestions, select the preferred sentence, and speak it.
8. Use the emergency siren when urgent help is needed.

## Spellboard and board discovery

The left board rail supports:

- `.obf` and `.obz` uploads.
- Board preview thumbnails.
- Board selection and deletion.
- Search by board name or symbol label.
- Previous/next board navigation for fast cycling.
- Contextual suggestions across all loaded boards.

The local contextual relationship engine is intentionally fast and predictable. It uses AAC-friendly relationships for common concepts such as food, drinks, pain, help, home, and actions. It works without an AI request and does not rearrange the user's main board.

## GhostCursor

GhostCursor supports two related interaction modes:

### Native Windows cursor mode

Run the Python controller when you need the cursor to move across the entire Windows desktop:

```powershell
cd Backend
pip install -r requirements.txt
python ghost_cursor.py
```

Features:

- MediaPipe Face Mesh nose landmark tracking.
- Calibrated and smoothed Windows cursor movement.
- Deliberate blink-to-click using adaptive eye-aspect-ratio calibration.
- Nose-based scrolling: move the nose near the top or bottom of the camera frame.
- `C` recalibrates the neutral nose position.
- `Esc` stops the controller and releases the webcam.
- The Python window displays live EAR, threshold, blink, and scroll status.

When native mode is running, it owns the webcam. Pause the browser GhostCam preview to avoid camera contention.

### Browser GhostCam mode

The browser dock provides:

- Square live preview.
- Nose marker and eye-shaped tracking markers.
- Virtual browser cursor and blink-click feedback.
- Expand, minimize, drag, and corner positioning.
- Nose-pointer enable/disable setting.
- Cursor sensitivity setting.
- Center-screen blink confirmation and optional voice feedback.

The browser mode is useful for app-only interaction. Native mode is required for controlling applications outside the browser.

## SketchSpell

SketchSpell is a drawing-to-communication panel:

1. Hold the physical mouse button and draw on the canvas.
2. Use Undo, Redo, or Clear as needed.
3. Select Analyze drawing.
4. Confirm the recognized word and add it to the communication flow.

The canvas uses pointer capture and coordinate scaling so it remains usable across panel sizes. Nose movement alone currently controls the pointer; nose-as-pen drawing requires a separate pen-down/pen-up gesture mode.

## Emergency alerts

The emergency button is always visible above the workspace. Selecting an emergency category:

- Starts a repeating siren.
- Speaks the selected emergency phrase.
- Sends a caregiver WhatsApp message through Twilio.
- Keeps ringing until the user selects **Stop siren — caretaker arrived**.

Categories include help, pain, call caregiver, and medical emergency.

## Environment configuration

Create `Backend/.env` locally. Never commit it. Use `Backend/.env.example` as the template.

For deployment, create `Frontend/.env` from `Frontend/.env.example` and set `VITE_API_URL` to the public Render backend URL. The frontend falls back to the local Flask URL when this variable is not set.

### AI provider

Choose one provider:

```env
AI_PROVIDER=azure
```

Azure OpenAI:

```env
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
AZURE_OPENAI_DEPLOYMENT=your-deployment-name
AZURE_OPENAI_API_KEY=your-key
AZURE_OPENAI_API_VERSION=2024-10-21
```

Gemini:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-2.5-flash
```

Grok/xAI:

```env
AI_PROVIDER=grok
OPENAI_COMPATIBLE_API_KEY=your-key
OPENAI_COMPATIBLE_URL=https://api.x.ai/v1/chat/completions
OPENAI_COMPATIBLE_MODEL=grok-4-fast-reasoning
```

### Twilio WhatsApp

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
CARETAKER_WHATSAPP_TO=whatsapp:+91XXXXXXXXXX
WISPVOICE_USER_NAME=Alex
```

For Twilio Sandbox testing, the caretaker must join the configured WhatsApp Sandbox. Phone numbers must use the `whatsapp:+countrycode...` format.

## Run locally

Terminal 1 — backend:

```powershell
cd Backend
pip install -r requirements.txt
python main.py
```

Terminal 2 — frontend:

```powershell
cd Frontend
npm install
npm run dev
```

Open `http://localhost:8080`.

Terminal 3 — optional native cursor:

```powershell
cd Backend
python ghost_cursor.py
```

Use the backend for AI, drawing, and Twilio requests. Use `ghost_cursor.py` only when native Windows cursor control is required.

## Technology stack

- React, TypeScript, Vite, Tailwind CSS, and Framer Motion.
- MediaPipe Face Landmarker in the browser and Face Mesh in the native controller.
- Open Board Format `.obf` / `.obz` parsing.
- Flask and Flask-CORS.
- Python OpenCV, PyAutoGUI, and MediaPipe for native cursor control.
- Azure OpenAI, Gemini, or Grok/xAI-compatible APIs.
- Twilio WhatsApp Messaging API.
- Browser Speech Synthesis API.
- PWA service worker.

## How We Used Kiro

| Kiro Feature | How We Used It | Why It Mattered |
| :--- | :--- | :--- |
| **Vibe-Coding** | We used natural-language sessions to shape WispVoice’s GhostCam, Spellboard, SketchSpell, emergency, and contextual-suggestion flows. Kiro helped turn the accessibility requirements into working React, TypeScript, Python, and Flask modules. | We could iterate quickly on a complex multimodal product without losing the human-centered design goal. |
| **Agent Hooks** | We used reusable implementation patterns for camera lifecycle, face tracking, blink states, board selection, drawing analysis, speech output, and emergency actions. | Repeated interaction logic stayed consistent across browser and native cursor flows, reducing manual wiring and regression risk. |
| **Spec-Driven Development** | We described the onboarding sequence, Open Board Format workflow, nose-pointer behavior, blink confirmation, SketchSpell flow, contextual next-word behavior, and caregiver alert requirements before implementing them. | Clear specs helped us keep the solution focused on hands-free communication rather than isolated demos. |
| **Steering Docs** | We documented the technology stack, environment variables, camera ownership rules, AI provider options, native cursor setup, Twilio configuration, privacy boundaries, and demo instructions in the project README. | The team could understand how to run, test, and demonstrate the system without exposing credentials or mixing browser and native camera responsibilities. |
| **MCP / Documentation Context** | We researched MediaPipe face landmarks, blink detection, PyAutoGUI cursor control, AAC prediction patterns, and Open Board Format examples while making implementation decisions. | Using documentation and reference implementations helped us choose practical landmark indices, debounce behavior, board search patterns, and offline contextual fallbacks. |
| **Iterative UI Refinement** | We used repeated visual feedback to refine the responsive three-pane workspace, draggable GhostCam, neon Halloween mode, board previews, SketchSpell canvas, live tracking markers, speaker controls, and emergency siren. | Accessibility features became visible and demonstrable instead of remaining hidden behind backend code. |

## Privacy and safety

- Do not commit `.env` or API credentials.
- Camera access is permission-controlled and can be stopped.
- Native cursor control is optional and runs locally.
- AI suggestions do not replace the user's original words automatically.
- Emergency messages should be tested with a caregiver before real use.
- WispVoice is a hackathon prototype, not a medical device.
