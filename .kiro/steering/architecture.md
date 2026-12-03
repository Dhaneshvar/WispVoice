# Architecture steering

## Two-app boundary

### Frontend application

`Frontend/` is a Vite React TypeScript application. It owns routing, theme state, Open Board Format rendering, board search and navigation, SketchSpell canvas interaction, browser camera preview, browser speech synthesis, and user-facing feedback.

### Backend application

`Backend/` is a Flask application with CORS. It owns AI provider adapters, drawing identification, sentence completion, and Twilio WhatsApp delivery. `ghost_cursor.py` is an optional native Windows process for OS-wide cursor movement and blink clicking.

## Camera ownership

The browser GhostCam and native `ghost_cursor.py` both need webcam access. They should not be run against the same camera simultaneously. Browser mode keeps the stream in the page; native mode owns the camera when desktop-wide control is required.

## AI provider boundary

Provider selection is configuration-driven (`azure`, `gemini`, or `grok`). Provider keys are loaded only from the local backend environment and are never sent to the frontend or committed.

## Interaction pipeline

`camera frame -> face landmarks -> nose/eye metrics -> smoothed pointer state -> dwell/blink action -> visible feedback -> optional speech`

The Open Board Format and SketchSpell paths converge at the communication composer, so board words and recognized drawings can be reviewed, rephrased, and spoken consistently.

## Reliability rules

- Camera failures must show a friendly recovery state and must not advance calibration.
- AI failure must preserve the user's words and provide a local fallback suggestion.
- Twilio failure must be visible without blocking local speech or the emergency UI.
- `.env`, virtual environments, build output, and downloaded board packs stay out of version control.
