# Kiro implementation hooks

The project uses repeatable hook patterns rather than hidden runtime behavior:

- When a new gesture is added, update the browser marker, interaction state, feedback copy, and native-controller mapping together.
- When a board source is added, update preview metadata, search indexing, contextual relationships, and deletion state together.
- When an AI provider is added, update the provider adapter, `.env.example`, fallback behavior, and README configuration together.
- When an emergency category is added, update the UI label, speech copy, siren state, and caregiver message template together.

These rules keep the two applications aligned and make future Kiro agent work reviewable.
