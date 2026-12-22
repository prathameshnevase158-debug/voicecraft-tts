# VoiceCraft — Full-stack Text-to-Speech Application

A React + Node.js/Express full-stack implementation based on the supplied 23-page Text-to-Speech project brief. Includes the core workflow and the advanced feature set: registration/login, speech history, favorites, file text extraction, optional AI text enhancement, voice customization, admin analytics, rate limiting and provider-backed MP3 generation.

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- npm
- MongoDB local instance or MongoDB Atlas
- Optional: Microsoft Azure Speech resource for downloadable cloud-generated MP3 audio
- Optional: OpenAI API key for AI text enhancement

## Setup

1. Extract the ZIP and open the `tts-project` folder in VS Code.
2. Install root tools and app dependencies:

```bash
npm install
npm run install:all
```

3. Create `server/.env` by copying `server/.env.example` and configure `MONGODB_URI` and a long random `JWT_SECRET`.
4. Start MongoDB, then start both apps from the project root:

```bash
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000  
Health: http://localhost:5000/api/health

## Environment configuration

| Variable | Purpose |
|---|---|
| `PORT` | Backend port (default 5000) |
| `CLIENT_URL` | Allowed frontend origin |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret — replace before use |
| `JWT_EXPIRES_IN` | Token lifetime (default 7d) |
| `MAX_TEXT_LENGTH` | Maximum text length (default 5000) |
| `AZURE_SPEECH_KEY` | Azure Speech subscription key; server MP3 synthesis |
| `AZURE_SPEECH_REGION` | Azure Speech resource region |
| `OPENAI_API_KEY` | Optional AI enhancement service key |

Never put provider keys in the React app or commit `.env` files.

## Speech modes

- **Browser**: uses the browser Web Speech API. It speaks locally and does not require a provider key. Browser voice availability depends on the operating system/browser. Browser speech cannot reliably be exported as MP3 by a normal web page.
- **Cloud AI**: sends the request to Express, validates language/voice/text, calls Azure Speech, stores a generated MP3 in `server/audio`, and returns an audio URL. Configure the two Azure variables to enable it. This mode saves generated speech to authenticated user's history.

## Create an administrator

Register an account normally first, then run this from the `server` folder (or use the root with `npm --prefix server run create-admin -- ...`):

```bash
npm run create-admin -- "Admin Name" admin@example.com StrongPassword123
```

The command creates or promotes that email to the admin role. Keep the admin password private.

## API endpoints

| Method | Endpoint | Auth | Description |
|---|---|---:|---|
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/register` | No | Register |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| PATCH | `/api/auth/favorite-voice` | Yes | Toggle favorite voice |
| GET | `/api/voices` | No | Supported languages and voices |
| POST | `/api/tts` | Yes | Generate and save MP3 |
| GET | `/api/history` | Yes | User speech history/search |
| PATCH | `/api/history/:id/favorite` | Yes | Toggle speech favorite |
| DELETE | `/api/history/:id` | Yes | Delete history item |
| POST | `/api/extract` | Yes | Extract TXT/PDF/DOCX text |
| POST | `/api/enhance` | Yes | Optional AI enhancement |
| GET | `/api/admin/stats` | Admin | Usage analytics |

Send authenticated requests with `Authorization: Bearer <token>`.

## Project structure

```text
tts-project/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/     # App layout
│       ├── context/        # Authentication state
│       ├── pages/          # Studio, auth, history, admin
│       └── services/       # Axios API client
├── server/                 # Express backend
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── utils/
├── .gitignore
└── README.md
```

## Test checklist

- Register, login, logout, invalid credentials.
- Empty input and text over 5,000 characters.
- Change each language and verify matching voice options.
- Browser mode playback, pause and browser volume controls.
- Cloud mode with valid Azure key/region; test provider failure and network failure.
- Download generated MP3 and verify it opens.
- Upload TXT, PDF and DOCX; test unsupported/oversized files.
- Search history, favorite/unfavorite, delete history.
- Favorite voices and AI enhancement (when configured).
- Admin analytics with admin account; non-admin should receive 403.
- Check `/api/health` and test endpoints with Postman.

## Build and deployment

Build frontend:

```bash
npm run build
```

Deploy the `client` directory to Vercel/Netlify and the `server` directory to Render/Railway. Configure all server environment variables on the hosting provider. Set `VITE_API_URL` to the deployed backend API base (for example `https://your-api.example.com/api`) and `VITE_SERVER_URL` to the backend origin (for example `https://your-api.example.com`) before building the frontend. Configure `CLIENT_URL` on the backend to the deployed frontend origin. Use HTTPS and persistent/object storage for production audio; the included local `server/audio` folder is suitable for development and ephemeral hosting only.

## Notes / implementation boundaries

- The brief lists several possible TTS providers. This implementation uses Azure Speech for server-side MP3 generation and browser Web Speech API as a no-key local option; other providers are not wired in.
- MongoDB stores user accounts and speech metadata. MP3 files are stored locally in `server/audio`; cloud object storage is not configured.
- Admin role assignment is done by the explicit create-admin command. There is no public admin signup.
- AI enhancement requires an OpenAI API key and is disabled until configured.
- Voice availability and pronunciation depend on provider, browser, installed voices and language support. Check provider account quotas and pricing before production use.
- No automated test suite or Postman collection is bundled; use the test checklist and API table above to validate the running environment.
