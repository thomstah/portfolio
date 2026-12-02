export interface Project {
  /** Anchor for linking straight to this card, e.g. from the bio status. */
  id?: string;
  title: string;
  description: string;
  tags: string[];
  images?: string[];
  github?: string;
  demo?: string;
  /** Tints the border and card wash. Does not affect the title. */
  borderColor?: string;
  /** Tints the border, wash and title. Needs enough contrast to read. */
  accentColor?: string;
}

export const projects: Project[] = [
  {
    id: 'chess-coach',
    title: 'AI Chess Coach',
    description:
      "In progress. Imports my chess.com games, labels every move with Stockfish using a port of Lichess's formulas that reproduces its analysis exactly, and tags why each mistake happened. That drives daily puzzles drawn from 3.95M Lichess puzzles and my own blunders, plus Claude coaching that only cites engine-verified, legality-checked moves.",
    tags: ['Python', 'FastAPI', 'Stockfish', 'python-chess', 'Anthropic Claude', 'SQLModel'],
  },
  {
    title: 'Resume Studio',
    description:
      "Tailors a master LaTeX resume to a job posting, compiles it, and trims it to one page by reading what actually overflowed. Flags requirements I cannot meet before writing anything, then checks its own output against the master for invented claims.",
    tags: ['Next.js', 'TypeScript', 'Anthropic Claude', 'LaTeX', 'SQLite'],
    images: ['/projects/resume-studio-fit-report.png', '/projects/resume-studio-library.png'],
    github: 'https://github.com/thomstah/resume-studio',
    // The app's drafting green (#2e3a34) on the border, and the same hue
    // lightened for the title, which needs contrast the original cannot give.
    borderColor: '#2e3a34',
    accentColor: '#70a98c',
  },
  {
    title: 'DayNote',
    description: 'BeReal-inspired iOS journaling app with daily streak tracking, Core Data persistence, and push notification reminders. Submitted to the Swift Student Challenge. Supports 500+ entries with <100ms save/load times.',
    tags: ['Swift', 'SwiftUI', 'Core Data', 'UserDefaults', 'RESTful API'],
    images: ['/projects/daynote-home.png', '/projects/daynote-history.png'],
    github: 'https://github.com/thomstah/DayNote',
  },
  {
    title: 'Lyriq',
    description: "A solo full-stack AI platform that unpacks the meaning behind songs. Built with Claude Code and Claude's tool-use mode to enforce structured JSON across 18 backend modules — all covered by 142 fast, offline pytest tests. FastAPI background tasks cut cached loads from 1–3s to ~100ms, with a per-IP rate limiter guarding a $20/mo API budget.",
    tags: ['Next.js', 'FastAPI', 'Python', 'Anthropic Claude', 'Supabase'],
    accentColor: '#f59e0b',
  },
  {
    title: 'MavBeats',
    description: 'Web platform revealing campus music trends at UTA — real-time genre insights and Top 10 charts. Grew to 900+ students using Spotify auth, Supabase, and Recharts for interactive data visualizations.',
    tags: ['JavaScript', 'React', 'Next.js', 'Node.js', 'Spotify API', 'Supabase', 'PostgreSQL'],
    github: 'https://github.com/tancaotrannn/CSE3311',
    demo: 'https://mavbeats.vercel.app',
  },
  {
    title: 'FromMySilence',
    description: 'A digital wall for unspoken thoughts — inspired by The Unsent Project. Users anonymously post messages to named recipients that were never sent. Built with real-time Supabase sync and a clean, distraction-free interface.',
    tags: ['TypeScript', 'React', 'Tailwind CSS', 'Supabase', 'Vite'],
    github: 'https://github.com/thomstah/frommysilence',
    demo: 'https://thomstah.github.io/FromMySilence',
    accentColor: '#a78bfa',
  },
  {
    title: 'Purr4Furr',
    description: 'Mobile dating app for the furry community built at STEM Connect Hackathon Fall 2025. Features swipe-based discovery, intelligent matching, real-time messaging, and fursona-based identity profiles.',
    tags: ['TypeScript', 'React Native', 'Expo', 'Supabase', 'SQL'],
    demo: 'https://devpost.com/software/purr4furr',
  },
  {
    title: 'Personal Site',
    description: 'Pixel-art personal hub built with Next.js, Turborepo, and a custom LPC spritesheet character.',
    tags: ['TypeScript', 'Next.js', 'React'],
    github: 'https://github.com/thomstah/personal-site',
    demo: 'https://thommyxay.com',
  },
];
