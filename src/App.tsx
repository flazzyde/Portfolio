import { motion, useScroll, useSpring, useTransform, useMotionValue, useMotionTemplate, useReducedMotion, AnimatePresence, LayoutGroup } from "motion/react";
import { 
  Github, 
  Mail, 
  Terminal, 
  ChevronDown,
  MessageSquare,
  ArrowUp,
  Menu,
  X,
  Code2,
  Braces,
  Server,
  Database,
  Box,
  Cpu,
  Layers,
  Wrench,
  Sparkles
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { LegalSection, LegalTab } from "./components/LegalSection";
import { ContactSection } from "./components/ContactForm";
import { GitHubActivity } from "./components/GitHubActivity";
import { CodingStats } from "./components/CodingStats";
import { ProjectModal, type ModalProject as Project } from "./components/ProjectModal";
import { ProjectScrollStage } from "./components/ProjectScrollStage";

type SkillCategory = "Frontend" | "Backend & Daten" | "System & DevOps" | "Tools";

interface SkillItem {
  name: string;
  category: SkillCategory;
  summary: string;
  icon: "react" | "ts" | "node" | "tailwind" | "python" | "lua" | "debian" | "linux" | "supabase" | "vscode" | "antigravity" | "docker";
  matchTokens: string[];
}

interface PortfolioData {
  name: string;
  tagline: string;
  bio: string;
  skills: SkillItem[];
  skillCategories: Array<"Alle" | SkillCategory>;
  categories: string[];
  projects: Project[];
  socials: {
    github: string;
    email: string;
  };
}


// Initial placeholder data
const DEFAULT_DATA: PortfolioData = {
  name: "Odin (Flazzy)",
  tagline: "Softwareentwicklung mit Fokus auf Struktur und Praxis.",
  bio: "Ich bin Odin, angehender Softwareentwickler mit praktischer Erfahrung in Web-Anwendungen, Desktop-Tools, Discord-Bots und Linux-Infrastruktur. Auf der Suche nach einer Ausbildung, einem Praktikum oder einer Junior-Position präsentiere ich hier ausgewählte Eigenentwicklungen und verifizierte Nachweise.",
  skillCategories: ["Alle", "Frontend", "Backend & Daten", "System & DevOps", "Tools"],
  skills: [
    {
      name: "React",
      category: "Frontend",
      summary: "Moderne SPAs, Dashboards und modulare UI-Komponenten.",
      icon: "react",
      matchTokens: ["react", "next.js"]
    },
    {
      name: "TypeScript",
      category: "Frontend",
      summary: "Typsichere Web- und Full-Stack-Anwendungen mit klarer Struktur.",
      icon: "ts",
      matchTokens: ["typescript"]
    },
    {
      name: "Tailwind CSS",
      category: "Frontend",
      summary: "Responsive Layouts und konsistente Dark-Design-Systeme.",
      icon: "tailwind",
      matchTokens: ["tailwind"]
    },
    {
      name: "Node.js",
      category: "Backend & Daten",
      summary: "REST-APIs, Echtzeit-Backends, CLI-Tools und Discord-Bots.",
      icon: "node",
      matchTokens: ["node.js", "express", "discord.js"]
    },
    {
      name: "Python",
      category: "Backend & Daten",
      summary: "Automatisierung, Discord-Cogs, Flask-Backends und KI-Skripte.",
      icon: "python",
      matchTokens: ["python", "flask", "discord.py"]
    },
    {
      name: "Supabase",
      category: "Backend & Daten",
      summary: "PostgreSQL-Datenbanken, Authentifizierung und Echtzeit-Sync.",
      icon: "supabase",
      matchTokens: ["supabase", "postgresql"]
    },
    {
      name: "Lua",
      category: "Backend & Daten",
      summary: "Performance-orientiertes Scripting und Server-Erweiterungen.",
      icon: "lua",
      matchTokens: ["lua"]
    },
    {
      name: "Linux",
      category: "System & DevOps",
      summary: "Shell-Administration, Dienste, Netzwerke und Systemsicherheit.",
      icon: "linux",
      matchTokens: ["linux"]
    },
    {
      name: "Debian",
      category: "System & DevOps",
      summary: "Stabile Server-Setups, Paketverwaltung und Hosting-Betrieb.",
      icon: "debian",
      matchTokens: ["debian"]
    },
    {
      name: "Docker",
      category: "System & DevOps",
      summary: "Container-Deployments und sauber isolierte Services.",
      icon: "docker",
      matchTokens: ["docker"]
    },
    {
      name: "VSCode",
      category: "Tools",
      summary: "Tägliche Entwicklungsumgebung mit Debugging und Git-Workflows.",
      icon: "vscode",
      matchTokens: []
    },
    {
      name: "Antigravity",
      category: "Tools",
      summary: "KI-gestütztes Prototyping, Architektur-Iteration und Review.",
      icon: "antigravity",
      matchTokens: []
    }
  ],
  categories: ["Alle", "Web", "Tools", "Hosting", "Bots", "System", "FiveM"],
  projects: [
    {
      id: "flazzy-mcp",
      featured: true,
      highlight: true,
      category: "Web",
      title: "Flazzy MCP",
      description: "Kostenloser gehosteter MCP-Server, der KI-Assistenten wie Claude, ChatGPT und Cursor per OAuth und Streamable HTTP mit 20 Live-Tools verbindet – von Web-Suche, Wetter und GitHub bis Discord, Produktivität und eigener 20-GB-Filebox.",
      tech: ["Next.js", "MCP", "Streamable HTTP", "OAuth", "Cloudflare"],
      link: "https://mcp.flazzy.de",
      status: "Live · 20 Tools aktiv",
      platform: "Web & MCP-Clients (Claude, ChatGPT, Cursor)",
      features: [
        "20 Live-Tools in 7 Kategorien (9 weitere geplant): Web & Info, Entwickler-Tools, Produktivität, Dateien, Gaming & Discord, Kommunikation & Medien",
        "Live-Web-Suche (Tavily & DuckDuckGo), Wetter (Open-Meteo), Wikipedia & öffentliche Wechselkurs-APIs",
        "Entwickler- & Produktivitäts-Tools: GitHub, npm-Pakete, Stack Overflow, UUID-Generator, Kalender, Notizen & Aufgaben",
        "Integrierte Filebox (20 GB) & unbegrenzte Storage-Verbindungen zum Lesen, Speichern & Importieren von Dateien",
        "Kompatibel mit Claude Desktop/Code (mcp-remote), Cursor (.cursor/mcp.json) & ChatGPT Connectors",
        "Volle Kontrolle im Dashboard: OAuth-Login, Bearer-Key-Verwaltung, einzeln schaltbare Tools & Aufruf-Logs"
      ],
      highlights: [
        "In 60 Sekunden per Endpoint-URL verbunden – ohne Installation und ohne eigenen Server",
        "Zustandslos by Design: Jeder Tool-Call ist ein schneller, einzelner HTTP-Request",
        "Kein Prompt- oder Antwort-Logging: Statistik speichert nur Tool-Name, Status und Dauer",
        "Kostenlos ohne Kreditkarte mit Fair-Use-Limits (u. a. 300 Tool-Calls / 24h & 15 Web-Suchen / 24h)"
      ]
    },
    {
      id: "flazzy-toolbox",
      featured: false,
      highlight: true,
      category: "Tools",
      title: "Flazzy Toolbox",
      description: "Modulare Windows-Toolbox mit Plugin-System: Termine und Notizen per Hotkey anlegen, dazu Kalender, Aufgaben und weitere Apps zum Nachinstallieren. Alle Daten bleiben lokal, ohne Konto und ohne Tracking.",
      tech: ["Electron 33", "JavaScript", "NSIS", "Cloudflare R2", "Webviews"],
      link: "https://toolbox.flazzy.de",
      status: "v1.2.0 · In Entwicklung",
      platform: "Windows 10/11 (64-Bit)",
      version: "1.2.0",
      features: [
        "Quick-Add (Strg+Alt+Space): Termine & Notizen mit deutscher Erkennung von Datum und Uhrzeit",
        "Command Palette (Strg+K): Fuzzy-Suche über alle Aktionen und installierten Plugins",
        "Plugin-System: Apps wie Kalender, Notizen, Aufgaben & Passwort-Generator einzeln nachinstallierbar",
        "Windows-Toast Erinnerungen & Tray-Modus für nahtlosen Hintergrundbetrieb",
        "Tägliche Backups (max. 7), ZIP-Export/-Import & dynamische Theme-Engine (Dark/Light/System)",
        "Auto-Update mit SHA-256-Prüfung, Rollback-Schutz und getrenntem Stable/Beta-Kanal"
      ],
      highlights: [
        "100% lokal: Keine Registrierung, kein Login, kein Tracking",
        "Theme- und Akzentfarben-Vererbung an alle Webview-Plugins",
        "Granulare Update-Steuerung für jedes einzelne Plugin"
      ]
    },
    {
      id: "cloun",
      featured: false,
      category: "Web",
      title: "Cloun by Flazzy",
      description: "Ein Discord-Klon für Echtzeit-Kommunikation mit Servern, Channels, Direktnachrichten und Emoji-Reaktionen. (Entwicklung abgebrochen / archiviert).",
      tech: ["React", "TypeScript", "Supabase", "Tailwind"],
      link: "https://cloun.flazzy.de",
      discordInvite: "https://discord.gg/TQs6McKJJs",
      status: "Abgebrochen"
    },
    {
      id: "flazzydj",
      category: "Tools",
      title: "FlazzyDJ",
      description: "Ein intelligentes Python-Tool, das Demucs für die Stem-Separation nutzt und die Claude API als 'DJ-Brain' verwendet, um Musik dynamisch zu analysieren und zu mixen.",
      tech: ["Python", "Demucs", "Claude API"]
    },
    {
      id: "nsrp-bot",
      category: "Bots",
      title: "NSRP Discord Bot",
      description: "Ein umfangreicher Discord-Bot mit über 4700 Zeilen Code und 12 Cogs. Unterstützt thread-safe JSON-Datenhaltung und ist auf die Europe/Berlin Zeitzone optimiert.",
      tech: ["Python", "discord.py"]
    },
    {
      id: "flazzy-hub",
      category: "Web",
      title: "Flazzy Hub",
      description: "Eine Gaming-Plattform im Browser, die über die GameDistribution API eine Vielzahl von Spielen bereitstellt und AdSense für die Monetarisierung integriert.",
      tech: ["React", "GameDistribution API"]
    },
    {
      id: "content-engine",
      category: "Tools",
      title: "Content Engine 2026",
      description: "Ein umfassendes E-Book, das über Gumroad in deutscher und englischer Sprache vertrieben wird und wertvolle Insights für die digitale Zukunft bietet.",
      tech: ["Gumroad", "PDF"]
    },
    {
      id: "gdpr-cog",
      highlight: true,
      category: "Bots",
      title: "GDPR Discord Cog",
      description: "Ein spezialisiertes Modul für Discord-Bots, das DSGVO-konforme Datenabfragen (/meine-daten) mit HTML-Export und Live-Progress-Embeds ermöglicht.",
      tech: ["Python", "discord.py"]
    },
    {
      id: "egs-portal",
      highlight: true,
      category: "Web",
      title: "EGS Delbrück Portal",
      description: "Eine moderne Schul-Lernplattform mit interaktiven Quizzes, einem digitalen Sitzplan-Planer und einem Whiteboard für kollaboratives Lernen.",
      tech: ["React", "Supabase", "Flask-SocketIO", "Cloudflare Pages"]
    },
    {
      id: "nc",
      category: "Hosting",
      title: "Nextcloud Hosting",
      description: "Eigene Nextcloud-Instanz für sichere Datenverwaltung, Kalender-Synchronisation und Cloud-Storage.",
      tech: ["PHP", "MySQL", "Linux"]
    },
    {
      id: "odoo",
      category: "Hosting",
      title: "Odoo Cloud",
      description: "Deployment und Management einer Odoo ERP-Lösung in der Cloud für optimierte Geschäftsprozesse.",
      tech: ["Python", "PostgreSQL", "Docker"]
    },
    {
      id: "cd",
      category: "Tools",
      title: "PC Cheat Detector",
      description: "Ein spezialisiertes Tool zur Erkennung von Manipulationen und Third-Party Software auf Windows-Systemen.",
      tech: ["C++", "WinAPI"]
    },
    {
      id: "bt",
      category: "FiveM",
      title: "FiveM Ban Tool",
      description: "Globales Ban-System für FiveM Communities, um Cheater effektiv und dauerhaft auszuschließen.",
      tech: ["Node.js", "Lua", "Supabase"]
    },
    {
      id: "dw",
      category: "Web",
      title: "Discord Wrapped",
      description: "Eine Web-Anwendung, die Discord-Statistiken für Server-Communities visuell ansprechend aufbereitet.",
      tech: ["React", "D3.js", "Discord API"]
    },
    {
      id: "1",
      category: "FiveM",
      title: "FiveM Server",
      description: "Hosting und Management eines eigenen FiveM Servers mit Fokus auf Performance und Stabilität.",
      tech: ["Linux", "FiveM", "MySQL"]
    },
    {
      id: "2",
      category: "Hosting",
      title: "Datenbank Hosting",
      description: "Skalierbarer Hosting-Service für Datenbanken (PostgreSQL/MySQL) mit automatischer Optimierung.",
      tech: ["Docker", "PostgreSQL", "Debian"]
    },
    {
      id: "3",
      highlight: true,
      category: "Web",
      title: "100% E2E Chat",
      description: "Ein absolut sicherer Messenger mit vollständiger Ende-zu-Ende-Verschlüsselung der Nachrichten.",
      tech: ["Node.js", "Cryptography", "React"]
    },
    {
      id: "4",
      highlight: true,
      category: "Hosting",
      title: "Debian Server & Pterodactyl",
      description: "Einrichtung und Verwaltung eines eigenen Debian-Servers mit Pterodactyl Panel für Game-Server Hosting und Container-Management.",
      tech: ["Debian", "Linux", "Docker"]
    },
    {
      id: "5",
      category: "System",
      title: "Flazzy OS",
      description: "Ein vollwertiges Betriebssystem, entwickelt in Python, mit grafischer Oberfläche und eigenen System-Tools.",
      tech: ["Python", "GUI Libs"]
    },
    {
      id: "6",
      category: "FiveM",
      title: "FiveM Bus Simulation",
      description: "Ein hochgradig realistisches Bus-Simulations-Script für die FiveM-Plattform mit Fokus auf Immersion.",
      tech: ["Lua", "FiveM API"]
    },
    {
      id: "7",
      category: "Tools",
      title: "FiveM Server Launcher",
      description: "Ein maßgeschneiderter Launcher für FiveM Server mit integrierten Auto-Updates und optimierter Performance.",
      tech: ["C#", ".NET"]
    },
    {
      id: "8",
      category: "Bots",
      title: "Diverse Discord Bots",
      description: "Entwicklung verschiedenster Bots für Moderation, Entertainment und spezialisierte Community-Features.",
      tech: ["Node.js", "Discord.js"]
    },
    {
      id: "9",
      category: "Web",
      title: "WebAI",
      description: "Eine KI-gestützte Plattform für innovative Web-Services und intelligente Automatisierung. (Projekt eingestellt / archiviert)",
      tech: ["React", "Gemini API", "Tailwind"],
      status: "Eingestellt"
    },
    {
      id: "10",
      category: "Web",
      title: "Schul-Lehrervoting",
      description: "Ein sicheres und anonymes System zur Lehrerbewertung, entwickelt für den Einsatz an meiner Schule.",
      tech: ["React", "Supabase", "TypeScript"]
    },
    {
      id: "11",
      category: "Web",
      title: "Frosted Designs",
      description: "Full-Stack Ökosystem bestehend aus Website, Discord-Bot und Server-Management.",
      tech: ["Next.js", "Node.js", "Express"]
    },
    {
      id: "12",
      category: "Web",
      title: "Informatik Lernwebsite",
      description: "Eine Scratch-ähnliche visuelle Lernplattform, um Schülern die Grundlagen der Programmierung näherzubringen.",
      tech: ["React", "Blockly", "Motion"]
    },
    {
      id: "13",
      category: "Web",
      title: "Persönliches Portfolio",
      description: "Dieses Portfolio: Ein minimalistisches, hochperformantes Showcase meiner technischen Projekte.",
      tech: ["React", "Vite", "Motion"],
      link: "https://flazzy.de"
    }
  ],
  socials: {
    github: "https://github.com/flazzyde",
    email: "info@flazzy.de"
  }
};

function renderSkillIcon(icon: SkillItem["icon"]) {
  switch (icon) {
    case "react":
      return <Layers size={18} />;
    case "ts":
      return <Braces size={18} />;
    case "tailwind":
      return <Code2 size={18} />;
    case "node":
      return <Server size={18} />;
    case "python":
      return <Cpu size={18} />;
    case "supabase":
      return <Database size={18} />;
    case "lua":
      return <Code2 size={18} />;
    case "linux":
    case "debian":
      return <Terminal size={18} />;
    case "docker":
      return <Box size={18} />;
    case "vscode":
      return <Wrench size={18} />;
    case "antigravity":
      return <Sparkles size={18} />;
  }
}

interface SkillCardProps {
  skill: SkillItem;
  projectCount: number;
}

const SkillCard = React.forwardRef<HTMLDivElement, SkillCardProps>(
  ({ skill, projectCount }, forwardedRef) => {
    const localRef = React.useRef<HTMLDivElement | null>(null);
    const shouldReduceMotion = useReducedMotion();

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        localRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef]
    );

    const spotlightX = useMotionValue(0);
    const spotlightY = useMotionValue(0);
    const spotlightOpacity = useMotionValue(0);
    const smoothOpacity = useSpring(spotlightOpacity, { stiffness: 240, damping: 28 });
    const spotlightBg = useMotionTemplate`radial-gradient(240px circle at ${spotlightX}px ${spotlightY}px, rgba(255, 255, 255, 0.055), transparent 72%)`;

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (shouldReduceMotion || e.pointerType !== "mouse" || !localRef.current) return;
      const rect = localRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      spotlightX.set(e.clientX - rect.left);
      spotlightY.set(e.clientY - rect.top);
    };

    const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
      if (shouldReduceMotion || e.pointerType !== "mouse" || !localRef.current) return;
      const rect = localRef.current.getBoundingClientRect();
      spotlightX.set(e.clientX - rect.left);
      spotlightY.set(e.clientY - rect.top);
      spotlightOpacity.set(1);
    };

    const handlePointerLeave = () => {
      spotlightOpacity.set(0);
    };

    return (
      <motion.div
        ref={setRefs}
        layout={shouldReduceMotion ? false : "position"}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                scale: 0.98,
                transition: { duration: 0.15, ease: [0.16, 1, 0.3, 1] },
              }
        }
        whileHover={
          shouldReduceMotion
            ? undefined
            : {
                y: -4,
                borderColor: "rgba(255, 255, 255, 0.22)",
                boxShadow: "0 16px 34px -14px rgba(0, 0, 0, 0.6)",
              }
        }
        transition={{
          layout: { type: "spring", stiffness: 360, damping: 32, mass: 0.8 },
          y: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
          opacity: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
          scale: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
          borderColor: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
        }}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className="group relative overflow-hidden p-5 sm:p-6 border border-neutral-800/90 rounded-2xl bg-neutral-950/70 flex flex-col justify-between gap-4 cursor-default"
        id={`skill-${skill.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
      >
        {!shouldReduceMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              background: spotlightBg,
              opacity: smoothOpacity,
            }}
          />
        )}

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800/90 flex items-center justify-center text-neutral-400 group-hover:text-white group-hover:border-neutral-700 transition-colors duration-200">
              {renderSkillIcon(skill.icon)}
            </div>
            <span className="text-[11px] font-medium text-neutral-500 pt-0.5 text-right">
              {skill.category}
            </span>
          </div>

          <h3 className="font-display text-base sm:text-lg font-semibold tracking-tight text-neutral-100 group-hover:text-white transition-colors duration-200 mb-1.5">
            {skill.name}
          </h3>
          <p className="text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
            {skill.summary}
          </p>
        </div>

        <div className="relative z-10 pt-3 border-t border-neutral-900/90 flex items-center justify-between text-[11px] font-mono text-neutral-500">
          <span>
            {projectCount > 0
              ? `${projectCount} ${projectCount === 1 ? "Projekt" : "Projekte"}`
              : "Tägliches Setup"}
          </span>
        </div>
      </motion.div>
    );
  }
);
SkillCard.displayName = "SkillCard";

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

const ProjectCard = React.forwardRef<HTMLDivElement, ProjectCardProps>(
  ({ project, onSelect }, forwardedRef) => {
    const localRef = React.useRef<HTMLDivElement | null>(null);
    const shouldReduceMotion = useReducedMotion();

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        localRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef]
    );

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const spotlightX = useMotionValue(0);
    const spotlightY = useMotionValue(0);
    const spotlightOpacity = useMotionValue(0);

    const springConfig = { stiffness: 280, damping: 26, mass: 0.55 };
    const smoothX = useSpring(mouseX, springConfig);
    const smoothY = useSpring(mouseY, springConfig);
    const smoothGlowOpacity = useSpring(spotlightOpacity, { stiffness: 240, damping: 28 });

    const maxTilt = project.featured ? 1.8 : 2.6;
    const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
    const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);

    const iconX = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
    const iconY = useTransform(smoothY, [-0.5, 0.5], [-5, 5]);
    const contentX = useTransform(smoothX, [-0.5, 0.5], [-2.5, 2.5]);
    const contentY = useTransform(smoothY, [-0.5, 0.5], [-2.5, 2.5]);

    const spotlightBg = useMotionTemplate`radial-gradient(360px circle at ${spotlightX}px ${spotlightY}px, rgba(255, 255, 255, 0.055), transparent 72%)`;

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (shouldReduceMotion || e.pointerType !== "mouse" || !localRef.current) return;
      const rect = localRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      mouseX.set(px / rect.width - 0.5);
      mouseY.set(py / rect.height - 0.5);
      spotlightX.set(px);
      spotlightY.set(py);
    };

    const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
      if (shouldReduceMotion || e.pointerType !== "mouse" || !localRef.current) return;
      const rect = localRef.current.getBoundingClientRect();
      spotlightX.set(e.clientX - rect.left);
      spotlightY.set(e.clientY - rect.top);
      spotlightOpacity.set(1);
    };

    const handlePointerLeave = () => {
      mouseX.set(0);
      mouseY.set(0);
      spotlightOpacity.set(0);
    };

    return (
      <motion.div
        ref={setRefs}
        layout={shouldReduceMotion ? false : "position"}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 26, scale: 0.965 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.08 }}
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                y: -6,
                scale: 0.98,
                transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] },
              }
        }
        whileHover={
          shouldReduceMotion
            ? undefined
            : {
                y: -6,
                borderColor: "rgba(255, 255, 255, 0.22)",
                boxShadow: "0 22px 46px -14px rgba(0, 0, 0, 0.65)",
              }
        }
        transition={{
          layout: { type: "spring", stiffness: 360, damping: 32, mass: 0.8 },
          y: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
          scale: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
          borderColor: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
          boxShadow: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
          opacity: { duration: 0.26, ease: [0.16, 1, 0.3, 1] },
        }}
        style={
          shouldReduceMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformPerspective: 1000,
              }
        }
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className={`group relative overflow-hidden p-6 sm:p-8 rounded-[24px] sm:rounded-3xl border cursor-default flex flex-col h-full ${
          project.featured
            ? "border-neutral-700 bg-neutral-900/40 col-span-1 md:col-span-2 lg:col-span-2"
            : "border-neutral-900 bg-neutral-950/50"
        }`}
        id={`project-${project.id}`}
      >
        {!shouldReduceMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              background: spotlightBg,
              opacity: smoothGlowOpacity,
            }}
          />
        )}

        <div className="relative z-10 flex justify-between items-start gap-4 mb-6">
          <motion.div
            style={shouldReduceMotion ? undefined : { x: iconX, y: iconY }}
            className={`p-3 rounded-xl ${project.featured ? "bg-neutral-800/90 text-white" : "bg-neutral-900/90 text-neutral-400"} group-hover:text-white transition-colors duration-200`}
          >
            <Terminal size={22} />
          </motion.div>

          <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 pt-1 text-right">
            <span>{project.category}</span>
            {project.status && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    project.status.includes("Abgebrochen") || project.status.includes("Eingestellt")
                      ? "text-neutral-500"
                      : project.status.includes("Entwicklung")
                      ? "text-amber-400"
                      : project.status.includes("Live")
                      ? "text-emerald-400"
                      : "text-neutral-400"
                  }
                >
                  {project.status}
                </span>
              </>
            )}
          </div>
        </div>

        <motion.div
          style={shouldReduceMotion ? undefined : { x: contentX, y: contentY }}
          className="relative z-10 flex flex-col flex-grow"
        >
          <h3 className="text-xl sm:text-2xl font-display font-semibold tracking-tight mb-3 text-neutral-100 group-hover:text-white transition-colors duration-200">
            {project.title}
          </h3>

          <p className="text-neutral-400 text-sm sm:text-[15px] leading-relaxed mb-6 flex-grow">
            {project.description}
          </p>

          <p className="text-xs font-mono text-neutral-500 mb-6 truncate">
            {project.tech.slice(0, 4).join(" · ")}
            {project.tech.length > 4 ? ` · +${project.tech.length - 4}` : ""}
          </p>
        </motion.div>

        <div className="relative z-10 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="w-full py-3 px-5 rounded-xl border border-neutral-800 text-xs font-medium tracking-wide text-neutral-300 hover:text-white hover:border-neutral-600 hover:bg-neutral-900/60 transition-colors flex items-center justify-between group/btn cursor-pointer"
          >
            Details ansehen
            <ChevronDown size={14} className="transform -rotate-90 group-hover/btn:translate-x-1 transition-transform duration-200" />
          </button>

          {(project.discordInvite || project.link) && (
            <div className={`grid gap-3 ${project.discordInvite && project.link ? "grid-cols-2" : "grid-cols-1"}`}>
              {project.discordInvite && (
                <a
                  href={project.discordInvite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 rounded-xl bg-[#5865F2] text-white text-xs font-semibold hover:bg-[#4752c4] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <MessageSquare size={14} />
                  Discord
                </a>
              )}

              {project.link && (
                <a
                  href={project.link}
                  target={project.link.startsWith("mailto:") ? "_self" : "_blank"}
                  rel="noopener noreferrer"
                  className="py-3 px-4 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {project.id === "flazzy-mcp"
                    ? "Website öffnen"
                    : project.id === "flazzy-toolbox"
                    ? "Website & Download"
                    : project.link.startsWith("mailto:")
                    ? "Kontakt"
                    : "Demo"}
                </a>
              )}
            </div>
          )}
        </div>
      </motion.div>
    );
  }
);
ProjectCard.displayName = "ProjectCard";

interface Certificate {
  id: string;
  company: string;
  title: string;
  verificationUrl: string;
  isIframe: boolean;
  iframeSrc?: string;
}

const CERTIFICATES_DATA: Certificate[] = [
  {
    id: "cisco-ccst",
    company: "Cisco",
    title: "Cisco Certified Support Technician (CCST) Networking",
    verificationUrl: "https://www.credly.com/badges/6936701a-6e9e-47b3-92fa-60a3595aafc5",
    isIframe: true,
    iframeSrc: "https://www.credly.com/embedded_badge/6936701a-6e9e-47b3-92fa-60a3595aafc5"
  },
  {
    id: "cisco-cybersec",
    company: "Cisco",
    title: "Cisco Cybersecurity Badge",
    verificationUrl: "https://www.credly.com/badges/f88c4876-bdbc-4378-99c2-bb2979ebe7d2",
    isIframe: true,
    iframeSrc: "https://www.credly.com/embedded_badge/f88c4876-bdbc-4378-99c2-bb2979ebe7d2"
  },
  {
    id: "ibm-ai-literacy",
    company: "IBM",
    title: "IBM SkillsBuild - AI Literacy",
    verificationUrl: "https://www.credly.com/badges/a1b3d5da-0467-4ab5-bf56-54e08c26638c",
    isIframe: true,
    iframeSrc: "https://www.credly.com/embedded_badge/a1b3d5da-0467-4ab5-bf56-54e08c26638c"
  }
];

export default function App() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Alle");
  const [showExtraProjects, setShowExtraProjects] = useState(false);
  const [activeCertFilter, setActiveCertFilter] = useState("Alle");
  const [activeSkillFilter, setActiveSkillFilter] = useState<"Alle" | SkillCategory>("Alle");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [activeLegalTab, setActiveLegalTab] = useState<LegalTab>("impressum");
  const shouldReduceMotion = useReducedMotion();

  const skillCategoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = { Alle: DEFAULT_DATA.skills.length };
    for (const skill of DEFAULT_DATA.skills) {
      counts[skill.category] = (counts[skill.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const skillProjectCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const skill of DEFAULT_DATA.skills) {
      if (skill.matchTokens.length === 0) {
        counts[skill.name] = 0;
        continue;
      }
      counts[skill.name] = DEFAULT_DATA.projects.filter((p) =>
        p.tech.some((t) => {
          const lower = t.toLowerCase();
          return skill.matchTokens.some((tok) => lower.includes(tok));
        })
      ).length;
    }
    return counts;
  }, []);

  const visibleSkills = DEFAULT_DATA.skills.filter(
    (skill) => activeSkillFilter === "Alle" || skill.category === activeSkillFilter
  );

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = { Alle: DEFAULT_DATA.projects.length };
    for (const project of DEFAULT_DATA.projects) {
      counts[project.category] = (counts[project.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredProjects = DEFAULT_DATA.projects.filter(project => 
    activeFilter === "Alle" || project.category === activeFilter
  );

  const highlightProjects = filteredProjects.filter(project => project.highlight);
  const stageProjects = activeFilter === "Alle"
    ? highlightProjects
    : filteredProjects;
  const extraProjects = activeFilter === "Alle"
    ? filteredProjects.filter(project => !project.highlight)
    : [];
  const hiddenProjectsCount = extraProjects.length;

  const filteredCertificates = CERTIFICATES_DATA.filter(cert =>
    activeCertFilter === "Alle" || cert.company === activeCertFilter
  );

  const openLegal = (tab: LegalTab) => {
    setActiveLegalTab(tab);
    setLegalOpen(true);
    try {
      window.history.pushState(null, "", `#${tab}`);
    } catch {
      // ignore
    }
    setTimeout(() => {
      const el = document.getElementById("legal");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const closeLegal = () => {
    setLegalOpen(false);
    if (window.location.hash === "#impressum" || window.location.hash === "#datenschutz") {
      try {
        window.history.pushState(null, "", window.location.pathname);
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === "#impressum") {
        setActiveLegalTab("impressum");
        setLegalOpen(true);
        setTimeout(() => {
          document.getElementById("legal")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 200);
      } else if (hash === "#datenschutz") {
        setActiveLegalTab("datenschutz");
        setLegalOpen(true);
        setTimeout(() => {
          document.getElementById("legal")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 200);
      }
    };

    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => window.removeEventListener("hashchange", checkHash);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openProjectModal = (project: Project) => {
    setSelectedProject(project);
  };

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -140]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.12,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 14, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.48,
        ease: [0.16, 1, 0.3, 1]
      }
    },
  };

  return (
    <div className="relative min-h-screen font-sans bg-black text-white overflow-x-clip">
      {/* Architectural Tech-Grid & Subtle Ambient Light Accents */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0 bg-tech-grid" />
        <div
          className="absolute top-[-18%] left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-[130px] opacity-60"
          style={{
            background: "radial-gradient(circle, rgba(255,255,255,0.065) 0%, rgba(255,255,255,0.015) 45%, transparent 75%)",
          }}
        />
        <motion.div 
          style={{ y: y1 }}
          className="absolute top-[-10%] right-[-5%] w-[420px] h-[420px] bg-neutral-900/25 rounded-full blur-[120px]"
        />
        <motion.div 
          style={{ y: y2 }}
          className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-neutral-900/15 rounded-full blur-[150px]"
        />
      </div>

      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-white z-50 origin-left"
        style={{ scaleX }}
      />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-40 bg-neutral-950/85 backdrop-blur-md border-b border-neutral-900">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a href="#" className="font-display font-bold text-xl tracking-tighter hover:opacity-80 transition-opacity whitespace-nowrap shrink-0">
            FLAZZY<span className="text-neutral-500">.DE</span>
          </a>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-400">
            {[
              { label: "Projekte", href: "#work", id: "nav-projekte" },
              { label: "Zertifikate", href: "#certificates", id: "nav-zertifikate" },
              { label: "Skills", href: "#skills", id: "nav-skills" },
              { label: "Kontakt", href: "#contact", id: "nav-kontakt" },
            ].map((item) => (
              <a 
                key={item.id} 
                href={item.href}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
                id={item.id}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="hidden md:block shrink-0">
            <a 
              href="#contact"
              className="bg-white text-black px-4 py-2 rounded-lg text-xs font-semibold hover:bg-neutral-200 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              id="nav-hire-me"
            >
              <Mail size={14} />
              Kontakt
            </a>
          </div>

          <button 
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-neutral-400 hover:text-white transition-colors focus:outline-none"
            aria-label="Menü öffnen"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation Drawer Outline */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="w-full bg-neutral-950/95 border-b border-neutral-900 md:hidden overflow-hidden backdrop-blur-xl absolute top-16 left-0 right-0 z-30"
            >
              <div className="px-6 py-8 flex flex-col gap-6 text-left">
                {[
                  { label: "Projekte", href: "#work" },
                  { label: "Zertifikate", href: "#certificates" },
                  { label: "Skills", href: "#skills" },
                  { label: "Kontakt", href: "#contact" },
                ].map((item, idx) => (
                  <motion.a 
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="font-display text-2xl font-bold tracking-tight text-neutral-300 hover:text-white transition-colors pb-2 border-b border-neutral-900/40"
                  >
                    {item.label}
                  </motion.a>
                ))}
                
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="pt-2 flex flex-col gap-3"
                >
                  <a 
                    href="#contact"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-full py-3.5 rounded-xl bg-white text-black text-center font-semibold text-sm shadow-md hover:bg-neutral-200 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Mail size={16} />
                    Kontaktformular
                  </a>
                  <a 
                    href={DEFAULT_DATA.socials.github} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full py-3.5 rounded-xl border border-neutral-800 text-neutral-300 text-center font-semibold text-sm hover:bg-neutral-900/50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Github size={16} />
                    GitHub Profil
                  </a>

                  <div className="pt-2 border-t border-neutral-900 flex items-center justify-center gap-6 text-xs font-sans font-medium text-neutral-500">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        openLegal("impressum");
                      }}
                      className="hover:text-white transition-colors uppercase tracking-wider underline underline-offset-4 cursor-pointer"
                    >
                      Impressum
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        openLegal("datenschutz");
                      }}
                      className="hover:text-white transition-colors uppercase tracking-wider underline underline-offset-4 cursor-pointer"
                    >
                      Datenschutz
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 md:pt-44 md:pb-24 px-4 sm:px-6 max-w-7xl mx-auto flex flex-col items-center text-center z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center max-w-4xl"
        >
          <motion.p 
            variants={itemVariants}
            className="text-xs sm:text-sm font-medium tracking-wide text-neutral-400 mb-5 md:mb-6"
          >
            Ausbildung <span aria-hidden="true" className="mx-2 text-neutral-700">·</span> Praktikum <span aria-hidden="true" className="mx-2 text-neutral-700">·</span> Junior Development
          </motion.p>
          
          <motion.h1
            variants={itemVariants}
            className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.08] mb-6 md:mb-8 text-balance text-white"
          >
            {DEFAULT_DATA.tagline}
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className="max-w-2xl text-neutral-400 text-base sm:text-lg mb-10 md:mb-12 leading-relaxed px-2"
          >
            {DEFAULT_DATA.bio}
          </motion.p>
          
          <motion.div 
            variants={itemVariants}
            className="flex flex-wrap items-center gap-4 justify-center"
          >
            <a 
              href="#work"
              className="px-6 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              Ausgewählte Projekte
              <ChevronDown size={15} className="transform -rotate-90" />
            </a>
            <a 
              href="#contact"
              className="px-6 py-3 rounded-xl border border-neutral-800 bg-neutral-950/60 text-neutral-200 text-sm font-medium hover:border-neutral-600 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Mail size={15} />
              Kontakt aufnehmen
            </a>
            <a 
              href={DEFAULT_DATA.socials.github} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-3 rounded-xl border border-neutral-900 text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors" 
              aria-label="GitHub Profil"
              id="hero-github"
            >
              <Github size={18} />
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* Work Section (Directly after Hero for Companies) */}
      <section id="work" className="relative py-16 md:py-22 px-4 sm:px-6 max-w-7xl mx-auto overflow-visible border-t border-neutral-900/80 scroll-mt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4 md:gap-8">
          <motion.div 
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-left"
          >
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-3 tracking-tight text-white">
              {activeFilter === "Alle" ? "Ausgewählte Projekte" : "Projekte"}
            </h2>
            <p className="text-neutral-400 max-w-xl text-sm sm:text-base leading-relaxed">
              Praxisnahe Eigenentwicklungen aus Web, Automatisierung und Linux-Infrastruktur.
            </p>
          </motion.div>
          <motion.div 
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="h-[1px] flex-grow bg-neutral-900 hidden md:block mx-12 mb-3 origin-left" 
          />
          <motion.span 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="font-mono text-xs sm:text-sm text-neutral-500 hidden md:block mb-2 tabular-nums whitespace-nowrap"
          >
            {stageProjects.length + (showExtraProjects ? extraProjects.length : 0)} von {filteredProjects.length} angezeigt
          </motion.span>
        </div>

        {/* Filter Bar */}
        <LayoutGroup id="project-filter-slider">
          <div className="flex items-center gap-1.5 mb-10 md:mb-12 overflow-x-auto pb-2 scrollbar-hide">
            <div className="inline-flex items-center gap-1 p-1 bg-neutral-900/80 border border-neutral-800/80 rounded-xl">
              {DEFAULT_DATA.categories.map((cat) => {
                const count = categoryCounts[cat] ?? 0;
                const isActive = activeFilter === cat;
                return (
                  <motion.button
                    key={cat}
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    onClick={(e) => {
                      setActiveFilter(cat);
                      e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                    }}
                    className={`relative inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? "text-black font-semibold"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="project-filter-active-bg"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 460, damping: 34, mass: 0.75 }
                        }
                        className="absolute inset-0 rounded-lg bg-white shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                    <span
                      className={`relative z-10 font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-md transition-colors duration-200 ${
                        isActive
                          ? "bg-black/10 text-black/75"
                          : "bg-neutral-800/80 text-neutral-400"
                      }`}
                    >
                      {count}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </LayoutGroup>

        {/* Interactive Sticky Scroll Stage */}
        <ProjectScrollStage
          projects={stageProjects}
          onOpenFullscreen={openProjectModal}
        />

        {activeFilter === "Alle" && hiddenProjectsCount > 0 && (
          <div className="mt-10 space-y-8">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                aria-expanded={showExtraProjects}
                onClick={() => setShowExtraProjects((prev) => !prev)}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl border border-neutral-800 bg-neutral-950/80 text-sm font-medium text-neutral-300 hover:text-white hover:border-neutral-600 hover:bg-neutral-900/70 transition-colors cursor-pointer"
              >
                <span>
                  {showExtraProjects
                    ? "Weitere Projekte ausblenden"
                    : `Weitere ${hiddenProjectsCount} Projekte anzeigen`}
                </span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${showExtraProjects ? "rotate-180" : ""}`}
                />
              </button>
            </div>

            <AnimatePresence>
              {showExtraProjects && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left"
                >
                  {extraProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onSelect={openProjectModal}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Certificates Section */}
      <section id="certificates" className="py-16 md:py-24 px-4 sm:px-6 border-t border-neutral-900 bg-neutral-950/20 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[20%] left-[50%] -translate-x-1/2 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4 md:gap-8">
            <motion.div 
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-left"
            >
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-3 tracking-tight text-white">Zertifikate</h2>
              <p className="text-neutral-400 max-w-xl text-sm sm:text-base leading-relaxed">Offizielle Auszeichnungen und verifizierte Qualifikationen von Cisco und IBM.</p>
            </motion.div>
            <motion.div 
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              className="h-[1px] flex-grow bg-neutral-900 hidden md:block mx-12 mb-3 origin-left" 
            />
            <motion.span 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="font-mono text-xs sm:text-sm text-neutral-500 hidden md:block mb-2 tabular-nums whitespace-nowrap"
            >
              Nachweise ({filteredCertificates.length})
            </motion.span>
          </div>

          {/* Certificate Filter Bar */}
          <LayoutGroup id="cert-filter-slider">
            <div className="flex gap-3 mb-10 md:mb-12 overflow-x-auto pb-2 scrollbar-hide">
              <div className="inline-flex items-center gap-1 p-1 bg-neutral-900/80 border border-neutral-800/80 rounded-xl">
                {["Alle", "Cisco", "IBM"].map((company) => {
                  const isActive = activeCertFilter === company;
                  return (
                    <motion.button
                      key={company}
                      type="button"
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                      onClick={() => setActiveCertFilter(company)}
                      className={`relative px-4 py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? "text-black font-semibold"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="cert-filter-active-bg"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 460, damping: 34, mass: 0.75 }
                          }
                          className="absolute inset-0 rounded-lg bg-white shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{company}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </LayoutGroup>

          {/* Minimalist Grid of Badges */}
          <div className="flex flex-wrap gap-8 justify-center items-center min-h-[180px] py-4">
            <AnimatePresence mode="popLayout">
              {filteredCertificates.length > 0 ? (
                filteredCertificates.map((cert) => (
                  <motion.a
                    key={cert.id}
                    href={cert.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${cert.title} – Auf Credly verifizieren`}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    whileHover={{ y: -4, borderColor: "rgba(255, 255, 255, 0.25)" }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="relative flex items-center justify-center overflow-hidden w-[180px] h-[300px] rounded-2xl border border-neutral-900 bg-neutral-950/40 hover:border-neutral-700 transition-colors select-none cursor-pointer"
                  >
                    <div className="w-[150px] h-[270px] relative rounded-none overflow-hidden flex items-center justify-center pointer-events-none">
                      <div className="w-[150px] h-[270px] flex items-center justify-center">
                        <iframe 
                          name="acclaim-badge" 
                          frameBorder="0" 
                          id={`embedded-badge-${cert.id}`} 
                          scrolling="no" 
                          src={cert.iframeSrc} 
                          style={{ width: "150px", height: "270px" }} 
                          title={cert.title}
                          className="bg-transparent filter drop-shadow-md pointer-events-none"
                        />
                      </div>
                      <div className="absolute inset-0 bg-transparent z-10" />
                    </div>
                  </motion.a>
                ))
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-neutral-500 text-sm text-center py-12"
                >
                  Noch keine Zertifikate gelistet
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="relative py-20 px-4 sm:px-6 bg-neutral-900/30 border-t border-neutral-900/80 scroll-mt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4 md:gap-8">
            <motion.div 
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-left"
            >
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-3 tracking-tight text-white">
                Tech Stack
              </h2>
              <p className="text-neutral-400 max-w-xl text-sm sm:text-base leading-relaxed">
                Sprachen, Frameworks und Systeme aus meiner praktischen Entwicklung.
              </p>
            </motion.div>
            <motion.div 
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              className="h-[1px] flex-grow bg-neutral-900 hidden md:block mx-12 mb-3 origin-left" 
            />
            <motion.span 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="font-mono text-xs sm:text-sm text-neutral-500 hidden md:block mb-2 tabular-nums whitespace-nowrap"
            >
              {visibleSkills.length} von {DEFAULT_DATA.skills.length} Technologien
            </motion.span>
          </div>

          {/* Tech Stack Category Filter Bar */}
          <LayoutGroup id="skill-filter-slider">
            <div className="flex items-center gap-1.5 mb-8 md:mb-10 overflow-x-auto pb-2 scrollbar-hide">
              <div className="inline-flex items-center gap-1 p-1 bg-neutral-900/80 border border-neutral-800/80 rounded-xl">
                {DEFAULT_DATA.skillCategories.map((cat) => {
                  const count = skillCategoryCounts[cat] ?? 0;
                  const isActive = activeSkillFilter === cat;
                  return (
                    <motion.button
                      key={cat}
                      type="button"
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                      onClick={(e) => {
                        setActiveSkillFilter(cat);
                        e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                      }}
                      className={`relative inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? "text-black font-semibold"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="skill-filter-active-bg"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 460, damping: 34, mass: 0.75 }
                          }
                          className="absolute inset-0 rounded-lg bg-white shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                      <span
                        className={`relative z-10 font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-md transition-colors duration-200 ${
                          isActive
                            ? "bg-black/10 text-black/75"
                            : "bg-neutral-800/80 text-neutral-400"
                        }`}
                      >
                        {count}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </LayoutGroup>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <AnimatePresence mode="popLayout">
              {visibleSkills.map((skill) => (
                <SkillCard
                  key={skill.name}
                  skill={skill}
                  projectCount={skillProjectCounts[skill.name] ?? 0}
                />
              ))}
            </AnimatePresence>
          </div>

          <GitHubActivity githubUrl={DEFAULT_DATA.socials.github} />

          <CodingStats />
        </div>
      </section>

      {/* Contact Form Section (Formspree) */}
      <ContactSection onOpenLegal={openLegal} />

      {/* Legal Section (Impressum & Datenschutz) */}
      <LegalSection
        isOpen={legalOpen}
        activeTab={activeLegalTab}
        onClose={closeLegal}
        onTabChange={setActiveLegalTab}
      />

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-neutral-900 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-neutral-500 text-sm">
            © {new Date().getFullYear()} Flazzy.de · Odin Dreier
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 sm:gap-x-8 gap-y-3 text-neutral-500 text-sm font-medium">
            <a href="#work" className="hover:text-white transition-colors">Projekte</a>
            <a href="#certificates" className="hover:text-white transition-colors">Zertifikate</a>
            <a href="#skills" className="hover:text-white transition-colors">Skills</a>
            <a href="#contact" className="hover:text-white transition-colors">Kontakt</a>
            <a href={DEFAULT_DATA.socials.github} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">GitHub</a>
            <button
              type="button"
              onClick={() => openLegal("impressum")}
              className="hover:text-white transition-colors cursor-pointer"
              id="footer-impressum-btn"
            >
              Impressum
            </button>
            <button
              type="button"
              onClick={() => openLegal("datenschutz")}
              className="hover:text-white transition-colors cursor-pointer"
              id="footer-datenschutz-btn"
            >
              Datenschutz
            </button>
          </div>
        </div>
      </footer>

      {/* Centered Vertical Scroll-Snap Project Showcase */}
      <ProjectModal
        project={selectedProject}
        projects={filteredProjects}
        onClose={() => setSelectedProject(null)}
      />

      {/* Scroll To Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.85, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 10 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={scrollToTop}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 p-3 sm:p-4 rounded-full bg-neutral-900/90 border border-neutral-800 text-white shadow-2xl backdrop-blur-md hover:border-neutral-500 hover:bg-neutral-800 transition-colors"
            aria-label="Scroll to top"
            id="scroll-to-top"
          >
            <ArrowUp size={18} className="sm:w-5 sm:h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
