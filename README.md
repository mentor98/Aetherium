# Aetherium — AI Chat Assistant

A full-stack, multimodal conversational AI application powered by Google's Gemini API with real-time streaming, speech recognition, neural voice synthesis, document & image analysis, search grounding citations, and an interface styled in the **Sophisticated Dark** aesthetic.

---

## Key Features

- **Real-Time Streaming Responses**: Server-Sent Events (SSE) streaming with support for Gemini models (`gemini-2.5-flash`, `gemini-2.5-pro`, and `gemini-2.5-flash-lite`).
- **Google Search Grounding**: Real-time web knowledge retrieval with clickable verified data source citations.
- **Multimodal File Upload**: Attach and parse images, PDFs, source code files, spreadsheets, markdown files, and plain text documents via drag-and-drop or file picker.
- **Live Voice Speech Input**: Browser-native `webkitSpeechRecognition` / `SpeechRecognition` support with live interim speech transcription.
- **Neural Text-to-Speech (TTS)**: Built-in `speechSynthesis` engine with adjustable playback rate, pitch, custom voice accent selection, and auto-narrate toggle.
- **Markdown & Code Terminal**: Rich markdown rendering supporting GFM tables, blockquote callouts, and code blocks with syntax highlighting, word wrap toggle, and one-click clipboard copying.
- **Persistent Chat History**: Session manager with conversation branching, renaming, deletion, and full JSON archive export/backup.
- **Sophisticated Dark Aesthetic**: Custom typography pairing **Instrument Serif** headings, **Plus Jakarta Sans** body, and **JetBrains Mono** telemetry with glowing cyan accents (`#06b6d4`) and `#0a0a0a` backdrop.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Motion
- **Backend / API**: Express 4, Node.js, `@google/genai` (Google Gen AI SDK)
- **Markdown & Formatting**: `react-markdown`, `remark-gfm`
- **Speech APIs**: Web Speech API (`SpeechRecognition`, `speechSynthesis`)
- **Storage**: LocalStorage with schema validation and JSON export utilities

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- A Google Gemini API Key (obtain from [Google AI Studio](https://aistudio.google.com/))

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd ai-chat-assistant
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file based on `.env.example`:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:3000`.

5. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

---

## Project Structure

```
├── server.ts                 # Express backend handling Gemini streaming & SSE
├── src/
│   ├── main.tsx              # React entry point
│   ├── App.tsx               # Primary application state, streaming loop, sessions
│   ├── types.ts              # Global TypeScript interfaces & types
│   ├── index.css             # Tailwind CSS & custom design tokens
│   ├── components/
│   │   ├── Header.tsx        # Top navigation, model selector, clear/settings trigger
│   │   ├── Sidebar.tsx       # Chat history drawer, session switcher & search
│   │   ├── ChatInput.tsx     # Voice recording, multimodal attachment & command bar
│   │   ├── ChatMessageItem.tsx # Message cards, TTS readout, copy, citations
│   │   ├── EmptyChatState.tsx  # Hero welcome & starter prompt triggers
│   │   ├── MarkdownRenderer.tsx # Markdown, tables, callouts & code terminals
│   │   └── SettingsModal.tsx # System instructions, voice settings, data vault
│   └── lib/
│       ├── constants.ts      # Models, starter prompts & system presets
│       ├── speech.ts         # Speech recognition & synthesis managers
│       └── storage.ts        # LocalStorage persistence & JSON archive export
├── package.json
└── tsconfig.json
```

---

## License

MIT License.
