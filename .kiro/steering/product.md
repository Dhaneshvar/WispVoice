# Product steering: WispVoice

## Mission

Help people with complex communication needs express a thought quickly, privately, and with as little motor effort as possible.

## Primary user journey

1. Complete GhostCam permission and calibration only after a usable camera stream is available.
2. Select words from Open Board Format boards or search the loaded board library.
3. Use contextual next-word suggestions without changing the user's original selection.
4. Switch to SketchSpell when drawing is easier than symbol selection.
5. Review an AI-assisted sentence, speak it, or send a clearly labeled emergency alert to a caregiver.

## Product principles

- The user's selected words remain visible and editable.
- Touch, mouse, keyboard, and speech output remain available as fallbacks.
- Face tracking is optional, local-first, and explicitly controllable.
- AI suggestions are assistive, deterministic where possible, and never silently replace user intent.
- Emergency actions require an intentional selection and provide visible and audible feedback.
- Light mode prioritizes clarity; Halloween mode adds atmosphere without reducing contrast or readability.

## Accessibility definition of done

- Every primary action has a visible label or accessible name.
- A user can pause nose-pointer control and use a physical mouse.
- The camera preview exposes tracking state without drawing status text over the user's face.
- The interface remains usable at narrow and wide viewport sizes.
