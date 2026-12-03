# WispVoice product specification

## Requirements

### R1 — AAC boards

The system shall load `.obf` and `.obz` files, show board previews, allow board selection/deletion, and provide search and previous/next navigation across loaded boards.

### R2 — Contextual communication

After a user selects a word, the system shall offer relevant AAC-friendly next words from local relationships and optionally use the configured AI provider for sentence completion. Suggestions must be dismissible and must not overwrite the user's selected tokens.

### R3 — Hands-free interaction

After camera permission and calibration succeed, the system shall expose a nose pointer and deliberate blink click. The user shall be able to pause or disable the pointer and adjust sensitivity. A native controller may be used for OS-wide control.

### R4 — SketchSpell

The system shall provide a scalable drawing canvas with pointer/mouse drawing, undo, redo, clear, analysis, and a path into the shared communication composer.

### R5 — Communication output

The user shall be able to review a sentence, speak it with browser speech synthesis, mute/unmute speaker output, and retain a visible confirmation of actions.

### R6 — Caregiver alerting

An intentional emergency category shall produce an audible siren, a spoken category, and an optional category-specific Twilio WhatsApp message. The siren shall continue until explicitly stopped.

### R7 — Privacy and safety

Camera access shall be permission-controlled. Secret keys shall remain server-side. The product shall clearly identify itself as a hackathon prototype and not a medical device.

## Acceptance checks

- A clean install can run `Backend/main.py` and `Frontend/npm run dev` independently.
- `Backend/.env.example` documents optional AI and Twilio configuration without real secrets.
- The application remains useful with camera, AI, or Twilio unavailable.
- The public repository contains a visible open-source license and this `.kiro` directory.
