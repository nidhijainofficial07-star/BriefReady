## Application rules
- Keep analysis classification and brief generation in the browser-safe feature service adapter; this frontend demo has no real AI calls or secrets.
- Store demo projects and profile in the shared provider, reading localStorage after hydration so navigation and reloads preserve edits without SSR mismatches.
- Use separate TanStack content routes inside the shared root shell, with leaf metadata; this keeps navigation and page titles consistent.
- Keep requirement evidence and client responses separate, and generate pending placeholders for unanswered questions even when checked resolved; this prevents uncertainty becoming definite scope.
