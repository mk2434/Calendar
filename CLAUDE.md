# CLAUDE.md (save as CLAUDE.md in your project root)
# Shared Calendar — Claude Code Rules
** Stack: React 18 + Vite + TypeScript + Tailwind + Supabase
** File Structure
src/
components/ - CalendarGrid, AgendaList, EventModal, Header
hooks/ - useEvents.ts (all Supabase calls live here)
lib/ - supabase.ts (Supabase client init)
types/ - Event interface
** Key Rules
- All Supabase logic in src/hooks/useEvents.ts only
- Responsive: grid view >= 768px, agenda view < 768px
- Event colors: blue, green, orange, red, purple (Tailwind classes)
- Dates stored as ISO 8601 strings in Supabase
** Commands
- Dev: npm run dev
- Build: npm run build
- Types: npx tsc --noEmit
IMPORTANT: .env is never committed — it holds VITE_SUPABASE_URL and KEY
IMPORTANT: Test mobile by resizing browser to 375px width