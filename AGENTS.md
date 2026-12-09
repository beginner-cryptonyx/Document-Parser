# Document Parser - Agent Instructions

## Project Structure

- **Frontend** (root): React 19 + TypeScript + Vite + Tailwind CSS v4
- **Backend** (`backend/`): FastAPI (Python) with OCR/document processing

## Commands

### Frontend
```bash
npm run dev       # Start dev server (port 5173)
npm run build     # Type-check + build (tsc -b && vite build)
npm run lint      # ESLint
npm run preview   # Preview production build
```

### Backend
```bash
cd backend
python main.py    # Start FastAPI on port 8000
```
Requires Python dependencies (install via `pip install -r requirements.txt` when populated)

## Architecture Notes

- Vite proxies `/api/*` → `http://127.0.0.1:8000` (see `vite.config.ts`)
- Backend serves uploaded files at `/uploads` (static mount)
- Session-based workflow: `/api/start-session` → `/api/upload-file` → `/api/start-parse` → `/api/edit-json`
- Backend modules in `backend/package/`: `OCR.py`, `ImageProcessing.py`, `FileHandling.py`

## Key Files

- `vite.config.ts` - Vite config with API proxy
- `backend/main.py` - FastAPI app entrypoint
- `eslint.config.js` - Flat config (JS/TS/React hooks/React refresh)
- `tsconfig.app.json` - Strict TS config (noUnusedLocals/Parameters, erasableSyntaxOnly)

## Conventions

- TypeScript: strict mode, no unused locals/params, verbatimModuleSyntax
- ESLint: flat config, no type-aware rules currently
- Tailwind v4 via `@tailwindcss/vite` plugin
- React 19 with new JSX transform