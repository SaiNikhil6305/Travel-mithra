# TravelMitra

**Your Journey, Your Language, Your Comfort.**

TravelMitra is an AI-powered, multilingual, voice-first civic transit assistant designed for elderly passengers, rural travelers, and users with limited digital literacy in India. It helps users search for train and bus journeys through natural voice or text conversations across 10 Indian languages.

## Supported Languages

- Telugu (`te` - తెలుగు)
- Hindi (`hi` - हिन्दी)
- Tamil (`ta` - தமிழ்)
- Kannada (`kn` - ಕನ್ನಡ)
- Malayalam (`ml` - മലയാളം)
- Marathi (`mr` - मराठी)
- Bengali (`bn` - বাংলা)
- Gujarati (`gu` - ગુજરાતી)
- Punjabi (`pa` - ਪੰਜਾਬੀ)
- English (`en` - English)

## Key Features

- **Voice-First & Elderly-Friendly UI**: Large touch targets, high-contrast colors, readable typography (`Atkinson Hyperlegible`), large-text toggle, dark mode, and spoken audio feedback.
- **Multilingual Speech & NLU**: Automatic language and script detection (including Romanized / code-mixed phrases), plus optional OpenAI Whisper & GPT-4o-mini integration when `OPENAI_API_KEY` is configured on the backend.
- **Smart City Disambiguation**: Never silently guesses ambiguous cities (e.g., Guntur vs. Guntakal, Aurangabad MH vs. Aurangabad BR) — always prompts the user with large confirmation buttons.
- **Locality-Aware Station Recommendations**: Recommends arrival stations based on destination locality (e.g., Ameerpet → Begumpet / Secunderabad) and nearby departure stations via optional GPS or manual city selection.
- **Honest Demonstration Data**: All train/bus availability and booking confirmations are clearly labelled as demonstration/sample data unless an authorized transport API is connected.

## Setup & Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Optional backend-only keys in `.env` (never exposed to the frontend):
   - `OPENAI_API_KEY` — Enables OpenAI Whisper speech-to-text, GPT-4o-mini travel NLU, and OpenAI TTS.
   - `TRANSPORT_API_KEY` & `TRANSPORT_API_BASE_URL` — Optional external transit API configuration.

3. **Start development servers** (Express API on port `5000` + Vite React app on port `5173`):
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

4. **Run tests**:
   ```bash
   npm test
   ```

5. **Build for production**:
   ```bash
   npm run build
   npm start
   ```
