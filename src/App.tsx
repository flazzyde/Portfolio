import { motion, MotionConfig, useScroll, useSpring, useTransform, useMotionValue, useMotionTemplate, useReducedMotion, AnimatePresence, LayoutGroup } from "motion/react";
import { 
  Github, 
  Mail, 
  Bell,
  Terminal, 
  ChevronDown,
  MessageSquare,
  ArrowUp,
  ArrowUpRight,
  Menu,
  Search,
  X
} from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { LegalSection, LegalTab } from "./components/LegalSection";
import { ContactSection } from "./components/ContactForm";
import { NewsletterSection } from "./components/NewsletterSection";
import { NewsletterModal } from "./components/NewsletterModal";
import { NewsletterFloatingPrompt, NewsletterInlineInvite } from "./components/NewsletterPrompts";
import { BetterStackFooterBadge } from "./components/BetterStackStatus";
import { GitHubActivity } from "./components/GitHubActivity";
import { CodingStats } from "./components/CodingStats";
import { ProjectModal, type ModalProject as Project } from "./components/ProjectModal";
import { ProjectScrollStage } from "./components/ProjectScrollStage";
import { CertificateScrollStage, type StageCertificate as Certificate } from "./components/CertificateScrollStage";
import { TechStackScrollStage, type StageSkillCategory as SkillCategory, type StageSkillItem as SkillItem } from "./components/TechStackScrollStage";
import {
  AccessibilityMenu,
  applyAccessibilityClasses,
  loadAccessibilitySettings,
  type AccessibilitySettings,
} from "./components/AccessibilityMenu";
import { CommandPalette } from "./components/CommandPalette";
import { HeroLiveShowcase } from "./components/HeroLiveShowcase";
import { useCanHover } from "./hooks/useIsDesktop";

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
  tagline: "Software, Tools und Systeme aus eigener Hand.",
  bio: "Ich bin Odin – Entwickler mit Fokus auf Web-Anwendungen, Desktop-Tools, Bots und Linux-Infrastruktur. Hier zeige ich ausgewählte Eigenentwicklungen, Architektur-Details und verifizierte Nachweise.",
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

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

const ProjectCard = React.forwardRef<HTMLDivElement, ProjectCardProps>(
  ({ project, onSelect }, forwardedRef) => {
    const localRef = React.useRef<HTMLDivElement | null>(null);
    const shouldReduceMotion = useReducedMotion();
    const canHover = useCanHover();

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
        initial={shouldReduceMotion ? false : { opacity: 0, x: -16, y: 14, scale: 0.985 }}
        whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
        viewport={{ once: false, amount: 0.12 }}
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                y: -6,
                scale: 0.98,
                transition: { duration: 0.14, ease: [0.16, 1, 0.3, 1] },
              }
        }
        whileHover={
          shouldReduceMotion || !canHover
            ? undefined
            : {
                y: -5,
                borderColor: "rgba(255, 255, 255, 0.22)",
                boxShadow: "0 22px 46px -14px rgba(0, 0, 0, 0.65)",
              }
        }
        transition={{
          x: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
          y: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
          scale: { duration: 0.26, ease: [0.16, 1, 0.3, 1] },
          borderColor: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
          boxShadow: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
          opacity: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
        }}
        style={
          shouldReduceMotion || !canHover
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
          <h3 className="text-xl sm:text-2xl font-display font-semibold tracking-[0.015em] mb-3 text-neutral-100 group-hover:text-white transition-colors duration-200">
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
            className="w-full min-h-[44px] py-3 px-5 rounded-xl border border-neutral-800 text-xs font-medium tracking-wide text-neutral-300 hover:text-white hover:border-neutral-600 hover:bg-neutral-900/60 transition-colors flex items-center justify-between group/btn cursor-pointer"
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
                  className="min-h-[44px] py-3 px-4 rounded-xl bg-[#5865F2] text-white text-xs font-semibold hover:bg-[#4752c4] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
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
                  className="min-h-[44px] py-3 px-4 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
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

const CERTIFICATES_DATA: Certificate[] = [
  {
    id: "cisco-linux-unhatched",
    company: "Cisco",
    title: "Linux Unhatched",
    verificationUrl: "https://www.credly.com/badges/6936701a-6e9e-47b3-92fa-60a3595aafc5",
    isIframe: true,
    iframeSrc: "https://www.credly.com/embedded_badge/6936701a-6e9e-47b3-92fa-60a3595aafc5"
  },
  {
    id: "cisco-iot",
    company: "Cisco",
    title: "Introduction to IoT",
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

function PortfolioPage({
  a11y,
  onChangeA11y,
}: {
  a11y: AccessibilitySettings;
  onChangeA11y: (next: AccessibilitySettings) => void;
}) {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [heroScrollFaded, setHeroScrollFaded] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Alle");
  const [showExtraProjects, setShowExtraProjects] = useState(false);
  const [activeCertFilter, setActiveCertFilter] = useState("Alle");
  const [activeSkillFilter, setActiveSkillFilter] = useState<"Alle" | SkillCategory>("Alle");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [activeLegalTab, setActiveLegalTab] = useState<LegalTab>("impressum");
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [newsletterModalOpen, setNewsletterModalOpen] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem("flazzy_newsletter_subscribed") === "1";
    } catch {
      return false;
    }
  });
  const [newsletterCooldownUntil, setNewsletterCooldownUntil] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem("flazzy_newsletter_cooldown_until");
      const parsed = raw ? Number.parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    } catch {
      return 0;
    }
  });
  const [dwellReady, setDwellReady] = useState(false);
  const [scrollDepthPct, setScrollDepthPct] = useState(0);
  const [isBottomNewsletterInView, setIsBottomNewsletterInView] = useState(false);
  const hasAutoOpenedNewsletterRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();

  const NEWSLETTER_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;

  const persistCooldown = useCallback(() => {
    const until = Date.now() + NEWSLETTER_COOLDOWN_MS;
    setNewsletterCooldownUntil(until);
    try {
      window.localStorage.setItem("flazzy_newsletter_cooldown_until", String(until));
    } catch {
      // ignore storage errors
    }
  }, [NEWSLETTER_COOLDOWN_MS]);

  const markNewsletterSubscribed = useCallback(() => {
    setNewsletterSubscribed(true);
    try {
      window.localStorage.setItem("flazzy_newsletter_subscribed", "1");
    } catch {
      // ignore storage errors
    }
  }, []);

  const openNewsletterModal = useCallback((isManual = true) => {
    if (!isManual) {
      hasAutoOpenedNewsletterRef.current = true;
    }
    setNewsletterModalOpen(true);
  }, []);

  const closeNewsletterModal = useCallback(() => {
    setNewsletterModalOpen(false);
    if (!newsletterSubscribed) {
      persistCooldown();
    }
  }, [newsletterSubscribed, persistCooldown]);

  const dismissFloatingPrompt = useCallback(() => {
    persistCooldown();
  }, [persistCooldown]);

  // Wait 12 seconds before any automatic newsletter prompt can appear
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDwellReady(true);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, []);

  // Suppress floating/auto prompts whenever bottom #newsletter section is visible
  useEffect(() => {
    const target = document.getElementById("newsletter");
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsBottomNewsletterInView(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const canAutoTriggerNewsletter =
    !newsletterSubscribed &&
    Date.now() >= newsletterCooldownUntil &&
    dwellReady &&
    !hasAutoOpenedNewsletterRef.current &&
    !newsletterModalOpen &&
    !selectedProject &&
    !legalOpen &&
    !isCommandPaletteOpen &&
    !isMenuOpen &&
    !isBottomNewsletterInView;

  // Scroll-depth trigger (~65% scroll after dwell time)
  useEffect(() => {
    if (!canAutoTriggerNewsletter) return;
    if (scrollDepthPct >= 65) {
      openNewsletterModal(false);
    }
  }, [canAutoTriggerNewsletter, scrollDepthPct, openNewsletterModal]);

  // Desktop exit-intent trigger when cursor leaves near top edge
  useEffect(() => {
    if (!canAutoTriggerNewsletter) return;
    const handleMouseLeave = (e: MouseEvent) => {
      if (window.innerWidth < 1024) return;
      if (e.clientY <= 8 && !e.relatedTarget) {
        openNewsletterModal(false);
      }
    };
    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [canAutoTriggerNewsletter, openNewsletterModal]);

  const showFloatingNewsletterPrompt =
    !newsletterSubscribed &&
    Date.now() >= newsletterCooldownUntil &&
    dwellReady &&
    scrollDepthPct >= 38 &&
    !newsletterModalOpen &&
    !selectedProject &&
    !legalOpen &&
    !isCommandPaletteOpen &&
    !isMenuOpen &&
    !isBottomNewsletterInView;

  // Global Cmd+K / Ctrl+K shortcut for Quick Command Palette
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth", block: "start" });
    }
  };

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
      } else if (hash === "#datenschutz") {
        setActiveLegalTab("datenschutz");
        setLegalOpen(true);
      }
    };

    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => window.removeEventListener("hashchange", checkHash);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sy = window.scrollY;
      setShowScrollTop(sy > 400);
      setHeroScrollFaded(sy > 90);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollDepthPct(Math.round((sy / docHeight) * 100));
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openProjectModal = (project: Project) => {
    setSelectedProject(project);
  };

  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -170]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, -230]);
  const heroScrollOpacity = useTransform(scrollY, [0, 140], [1, 0]);
  const heroScrollY = useTransform(scrollY, [0, 140], [0, 20]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.055,
        delayChildren: 0.08,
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-white focus:text-black focus:font-semibold focus:text-xs focus:shadow-xl"
      >
        Zum Hauptinhalt springen
      </a>

      {/* Architectural Tech-Grid & Parallax Ambient Light Canvas */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0 bg-tech-grid" />
        <div
          className="absolute top-[-18%] left-1/2 -translate-x-1/2 w-[940px] h-[540px] rounded-full blur-[130px] opacity-70"
          style={{
            background: "radial-gradient(circle, rgba(255,255,255,0.065) 0%, rgba(52,211,153,0.03) 38%, transparent 74%)",
          }}
        />
        <motion.div 
          style={{ y: shouldReduceMotion ? 0 : y1 }}
          className="absolute top-[-8%] right-[-4%] w-[440px] h-[440px] bg-neutral-900/30 rounded-full blur-[120px] will-change-transform"
        />
        <motion.div 
          style={{ y: shouldReduceMotion ? 0 : y2 }}
          className="absolute bottom-[-12%] left-[-6%] w-[620px] h-[620px] bg-neutral-900/20 rounded-full blur-[150px] will-change-transform"
        />
        <motion.div
          style={{ y: shouldReduceMotion ? 0 : y3 }}
          className="absolute top-[38%] right-[12%] w-[360px] h-[360px] bg-emerald-500/[0.045] rounded-full blur-[140px] will-change-transform"
        />
      </div>

      {/* Progress Bar */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-white via-emerald-300 to-white z-50 origin-left"
        style={{ scaleX }}
      />

      {/* Site Header & Navigation */}
      <header>
      <nav
        aria-label="Hauptnavigation"
        className="fixed top-0 w-full z-40 bg-neutral-950/85 backdrop-blur-md border-b border-neutral-900"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#"
            className="inline-flex items-center gap-2.5 font-display font-bold text-xl tracking-[0.03em] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
              className="w-6 h-6 shrink-0"
            >
              <rect x="2" y="2" width="60" height="60" rx="14" fill="#09090b" />
              <rect x="2" y="2" width="60" height="60" rx="14" stroke="#27272a" strokeWidth="2.5" />
              <path
                d="M21 46V18H44V24.5H28V29.5H39.5V36H28V46H21Z"
                fill="#ffffff"
              />
              <rect x="40" y="40" width="6" height="6" rx="1.5" fill="#34d399" />
            </svg>
            <span>
              FLAZZY<span className="text-neutral-500">.DE</span>
            </span>
          </a>
          
          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-400">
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
            <button
              type="button"
              onClick={() => openNewsletterModal(true)}
              className="hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              id="nav-newsletter"
            >
              Newsletter
            </button>
          </div>

          <div className="hidden md:block shrink-0">
            <a 
              href="#contact"
              className="bg-white text-black px-4 py-2 rounded-lg text-xs font-semibold hover:bg-neutral-200 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              id="nav-contact-cta"
            >
              <Mail size={14} />
              Kontakt
            </a>
          </div>

          <button 
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 text-neutral-400 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-xl"
            aria-label={isMenuOpen ? "Menü schließen" : "Menü öffnen"}
            aria-expanded={isMenuOpen}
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
              className="w-full max-h-[calc(100dvh-4rem)] overflow-y-auto bg-neutral-950/95 border-b border-neutral-900 md:hidden backdrop-blur-xl absolute top-16 left-0 right-0 z-30"
            >
              <div className="px-6 py-6 pb-[max(2rem,env(safe-area-inset-bottom))] flex flex-col gap-3 text-left">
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
                    className="font-display text-2xl font-bold tracking-[0.012em] text-neutral-300 hover:text-white transition-colors py-2.5 min-h-[44px] flex items-center border-b border-neutral-900/40"
                  >
                    {item.label}
                  </motion.a>
                ))}
                <motion.button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    openNewsletterModal(true);
                  }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.24 }}
                  className="font-display text-2xl font-bold tracking-[0.012em] text-emerald-400 hover:text-emerald-300 transition-colors py-2.5 min-h-[44px] flex items-center border-b border-neutral-900/40 text-left cursor-pointer"
                >
                  Newsletter
                </motion.button>
                
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="pt-3 flex flex-col gap-3"
                >
                  <a 
                    href="#contact"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-full min-h-[44px] py-3.5 rounded-xl bg-white text-black text-center font-semibold text-sm shadow-md hover:bg-neutral-200 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Mail size={16} />
                    Kontaktformular
                  </a>
                  <a 
                    href={DEFAULT_DATA.socials.github} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] py-3.5 rounded-xl border border-neutral-800 text-neutral-300 text-center font-semibold text-sm hover:bg-neutral-900/50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Github size={16} />
                    GitHub Profil
                  </a>

                  <div className="pt-2 border-t border-neutral-900 flex items-center justify-center gap-4 text-xs font-sans font-medium text-neutral-500">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        openLegal("impressum");
                      }}
                      className="min-h-[44px] px-3 inline-flex items-center hover:text-white transition-colors uppercase tracking-wider underline underline-offset-4 cursor-pointer"
                    >
                      Impressum
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        openLegal("datenschutz");
                      }}
                      className="min-h-[44px] px-3 inline-flex items-center hover:text-white transition-colors uppercase tracking-wider underline underline-offset-4 cursor-pointer"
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
      </header>

      <main id="main-content">
      {/* Split-Screen Hero Section */}
      <section
        id="hero-section"
        aria-labelledby="hero-heading"
        className="relative pt-24 pb-12 md:pt-36 md:pb-20 px-4 sm:px-6 xl:pr-16 max-w-7xl mx-auto z-10 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 flex flex-col justify-center items-start text-left"
          >
            <motion.p 
              variants={itemVariants}
              className="text-xs sm:text-sm font-medium tracking-[0.04em] text-neutral-400 mb-4 md:mb-5"
            >
              Odin Dreier <span aria-hidden="true" className="mx-2 text-emerald-400/75">·</span> Softwareentwicklung & Infrastruktur
            </motion.p>
            
            <motion.h1
              id="hero-heading"
              variants={itemVariants}
              className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-[0.005em] leading-[1.08] mb-5 md:mb-6 text-balance text-white"
            >
              {DEFAULT_DATA.tagline}
            </motion.h1>

            <motion.p 
              variants={itemVariants}
              className="max-w-xl text-neutral-400 text-base sm:text-[17px] mb-7 md:mb-9 leading-relaxed"
            >
              {DEFAULT_DATA.bio}
            </motion.p>
            
            <motion.div 
              variants={itemVariants}
              className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full sm:w-auto"
            >
              <a 
                href="#work"
                className="w-full sm:w-auto min-h-[44px] px-6 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                Ausgewählte Projekte
                <ChevronDown size={15} className="transform -rotate-90" />
              </a>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto">
                <a 
                  href="#contact"
                  className="flex-1 sm:flex-initial min-h-[44px] px-5 py-3 rounded-xl border border-neutral-800 bg-neutral-950/70 text-neutral-200 text-sm font-medium hover:border-neutral-600 hover:text-white transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Mail size={15} />
                  Kontakt
                </a>
                <a 
                  href={DEFAULT_DATA.socials.github} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="min-w-[44px] min-h-[44px] p-3 rounded-xl border border-neutral-900 text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors inline-flex items-center justify-center shrink-0" 
                  aria-label="GitHub Profil"
                  id="hero-github"
                >
                  <Github size={18} />
                </a>
                <button
                  type="button"
                  onClick={() => openNewsletterModal(true)}
                  className="min-w-[44px] min-h-[44px] px-3.5 py-3 rounded-xl border border-neutral-900 bg-neutral-950/70 text-neutral-300 hover:text-white hover:border-emerald-400/50 transition-colors inline-flex items-center justify-center gap-2 text-xs font-medium shrink-0 cursor-pointer whitespace-nowrap"
                  aria-label="Newsletter abonnieren"
                  id="hero-newsletter-btn"
                >
                  <Bell size={15} className="text-emerald-400" />
                  <span>Updates</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCommandPaletteOpen(true)}
                  className="min-w-[44px] min-h-[44px] px-3.5 py-3 rounded-xl border border-neutral-900 bg-neutral-950/70 text-neutral-400 hover:text-white hover:border-neutral-700 transition-colors inline-flex items-center justify-center gap-2 text-xs font-mono shrink-0 cursor-pointer"
                  aria-label="Schnellsuche öffnen (Strg+K)"
                  id="hero-command-palette-btn"
                >
                  <Search size={15} />
                  <span className="hidden sm:inline">Strg+K</span>
                </button>
              </div>
            </motion.div>
          </motion.div>

          <div className="lg:col-span-6 min-w-0">
            <HeroLiveShowcase
              projects={DEFAULT_DATA.projects}
              onOpenProject={openProjectModal}
            />
          </div>
        </div>

        {/* Subtle Vertical Right-Edge Scroll Indicator */}
        <motion.div
          style={{
            opacity: heroScrollOpacity,
            y: shouldReduceMotion ? 0 : heroScrollY,
          }}
          className={`absolute right-4 bottom-10 hidden xl:block z-10 will-change-transform ${
            heroScrollFaded ? "pointer-events-none" : ""
          }`}
        >
          <motion.a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              jumpToSection("work");
            }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            tabIndex={heroScrollFaded ? -1 : 0}
            aria-hidden={heroScrollFaded}
            aria-label="Nach unten zu den Projekten scrollen"
            className="group flex flex-col items-center gap-2.5 py-2 px-1 text-neutral-500 hover:text-neutral-200 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60 rounded-lg cursor-pointer"
          >
            <span className="[writing-mode:vertical-rl] font-mono text-[10px] uppercase tracking-[0.24em] select-none">
              Entdecken
            </span>
            <span
              aria-hidden="true"
              className="relative w-px h-14 bg-gradient-to-b from-neutral-700/80 via-neutral-800 to-transparent overflow-hidden"
            >
              {!shouldReduceMotion && (
                <motion.span
                  animate={{ y: [-20, 58] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
                  className="block w-full h-5 bg-gradient-to-b from-transparent via-emerald-300/90 to-transparent will-change-transform"
                />
              )}
            </span>
            <motion.span
              aria-hidden="true"
              animate={shouldReduceMotion ? undefined : { y: [0, 3, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
              className="will-change-transform"
            >
              <ChevronDown size={13} />
            </motion.span>
          </motion.a>
        </motion.div>
      </section>

      {/* Work Section */}
      <section
        id="work"
        aria-labelledby="work-heading"
        className="relative py-12 md:py-22 px-4 sm:px-6 max-w-7xl mx-auto border-t border-neutral-900/80 overflow-visible scroll-mt-20"
      >
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/35 to-transparent origin-center"
        />
        <div className="mb-8 md:mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8 pb-5 sm:pb-6">
            <motion.div 
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="text-left"
            >
              <h2
                id="work-heading"
                className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-3 tracking-[0.012em] text-white"
              >
                {activeFilter === "Alle" ? "Ausgewählte Projekte" : "Projekte"}
              </h2>
              <p className="text-neutral-400 max-w-xl text-sm sm:text-base leading-relaxed">
                Praxisnahe Eigenentwicklungen aus Web, Automatisierung und Linux-Infrastruktur.
              </p>
            </motion.div>
            <motion.span 
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="font-mono text-xs sm:text-sm text-neutral-500 hidden md:block tabular-nums whitespace-nowrap"
            >
              {stageProjects.length + (showExtraProjects ? extraProjects.length : 0)} von {filteredProjects.length} angezeigt
            </motion.span>
          </div>
          <motion.div
            aria-hidden="true"
            initial={shouldReduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            className="h-px w-full bg-gradient-to-r from-neutral-800 via-neutral-800/75 to-transparent origin-left"
          />
        </div>

        {/* Filter Bar */}
        <LayoutGroup id="project-filter-slider">
          <div className="flex items-center gap-1.5 mb-8 md:mb-12 overflow-x-auto pb-2 scrollbar-hide">
            <div className="inline-flex items-center gap-1 p-1 bg-neutral-900/80 border border-neutral-800/80 rounded-xl">
              {DEFAULT_DATA.categories.map((cat) => {
                const count = categoryCounts[cat] ?? 0;
                const isActive = activeFilter === cat;
                return (
                  <motion.button
                    key={cat}
                    type="button"
                    aria-pressed={isActive}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    onClick={(e) => {
                      setActiveFilter(cat);
                      e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                    }}
                    className={`relative inline-flex items-center gap-1.5 px-3.5 sm:px-4 min-h-[44px] sm:min-h-0 py-2.5 sm:py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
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
          <div className="mt-8 sm:mt-10 space-y-8">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                aria-expanded={showExtraProjects}
                onClick={() => setShowExtraProjects((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2.5 min-h-[44px] px-6 py-3 rounded-xl border border-neutral-800 bg-neutral-950/80 text-sm font-medium text-neutral-300 hover:text-white hover:border-neutral-600 hover:bg-neutral-900/70 transition-colors cursor-pointer"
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

      <div className="pb-10 md:pb-14">
        <NewsletterInlineInvite
          id="invite-after-work"
          label="Neue Software-Releases, Tools & Linux-Updates direkt ins Postfach"
          buttonText="Updates abonnieren"
          onOpen={() => openNewsletterModal(true)}
        />
      </div>

      {/* Certificates Section */}
      <section
        id="certificates"
        aria-labelledby="certificates-heading"
        className="py-12 md:py-24 px-4 sm:px-6 border-t border-neutral-900 bg-neutral-950/20 relative overflow-x-clip scroll-mt-20"
      >
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent origin-center"
        />
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[20%] left-[50%] -translate-x-1/2 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="mb-8 md:mb-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8 pb-5 sm:pb-6">
              <motion.div 
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="text-left"
              >
                <h2
                  id="certificates-heading"
                  className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-3 tracking-[0.012em] text-white"
                >
                  Zertifikate
                </h2>
                <p className="text-neutral-400 max-w-xl text-sm sm:text-base leading-relaxed">Offizielle Auszeichnungen und verifizierte Qualifikationen von Cisco und IBM.</p>
              </motion.div>
              <motion.span 
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                className="font-mono text-xs sm:text-sm text-neutral-500 hidden md:block tabular-nums whitespace-nowrap"
              >
                Nachweise ({filteredCertificates.length})
              </motion.span>
            </div>
            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
              className="h-px w-full bg-gradient-to-r from-neutral-800 via-neutral-800/75 to-transparent origin-left"
            />
          </div>

          {/* Certificate Filter Bar */}
          <LayoutGroup id="cert-filter-slider">
            <div className="flex gap-3 mb-8 md:mb-12 overflow-x-auto pb-2 scrollbar-hide">
              <div className="inline-flex items-center gap-1 p-1 bg-neutral-900/80 border border-neutral-800/80 rounded-xl">
                {["Alle", "Cisco", "IBM"].map((company) => {
                  const isActive = activeCertFilter === company;
                  return (
                    <motion.button
                      key={company}
                      type="button"
                      aria-pressed={isActive}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                      onClick={() => setActiveCertFilter(company)}
                      className={`relative px-4 min-h-[44px] sm:min-h-0 py-2.5 sm:py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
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

          {/* Sticky Certificate Showcase Stage */}
          <CertificateScrollStage certificates={filteredCertificates} />
        </div>
      </section>

      {/* Skills Section */}
      <section
        id="skills"
        aria-labelledby="skills-heading"
        className="relative py-14 md:py-20 px-4 sm:px-6 bg-neutral-900/30 border-t border-neutral-900/80 scroll-mt-20"
      >
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent origin-center"
        />
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 md:mb-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8 pb-5 sm:pb-6">
              <motion.div 
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="text-left"
              >
                <h2
                  id="skills-heading"
                  className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-3 tracking-[0.012em] text-white"
                >
                  Tech Stack
                </h2>
                <p className="text-neutral-400 max-w-xl text-sm sm:text-base leading-relaxed">
                  Sprachen, Frameworks und Systeme aus meiner praktischen Entwicklung.
                </p>
              </motion.div>
              <motion.span 
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                className="font-mono text-xs sm:text-sm text-neutral-500 hidden md:block tabular-nums whitespace-nowrap"
              >
                {visibleSkills.length} von {DEFAULT_DATA.skills.length} Technologien
              </motion.span>
            </div>
            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
              className="h-px w-full bg-gradient-to-r from-neutral-800 via-neutral-800/75 to-transparent origin-left"
            />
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
                      aria-pressed={isActive}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                      onClick={(e) => {
                        setActiveSkillFilter(cat);
                        e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                      }}
                      className={`relative inline-flex items-center gap-1.5 px-3.5 sm:px-4 min-h-[44px] sm:min-h-0 py-2.5 sm:py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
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
          
          {/* Sticky Tech Stack Stage */}
          <TechStackScrollStage
            skills={DEFAULT_DATA.skills}
            activeFilter={activeSkillFilter}
            skillProjectCounts={skillProjectCounts}
            projects={DEFAULT_DATA.projects}
            onOpenProject={openProjectModal}
          />

          <GitHubActivity githubUrl={DEFAULT_DATA.socials.github} />

          <CodingStats
            onFilterProjectsByCategory={(cat) => {
              setActiveFilter(cat);
              jumpToSection("work");
            }}
          />
        </div>
      </section>

      <div className="pt-8 md:pt-12">
        <NewsletterInlineInvite
          id="invite-before-contact"
          label="Kein Spam – nur gelegentliche Hinweise zu neuen Releases & Infrastruktur-Beiträgen"
          buttonText="Newsletter öffnen"
          onOpen={() => openNewsletterModal(true)}
        />
      </div>

      {/* Contact Form Section (Formspree) */}
      <ContactSection onOpenLegal={openLegal} />

      {/* Newsletter Section (Brevo Double-Opt-In) */}
      <NewsletterSection
        onOpenLegal={openLegal}
        onSubscribed={markNewsletterSubscribed}
      />
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-10 sm:mt-16 w-full border-t border-neutral-900 bg-neutral-950/75">
        <h2 className="sr-only">Fußbereich und weiterführende Links</h2>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/35 to-transparent"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-14 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-24 text-left">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-10 sm:pb-12">
            {/* Brand & Summary */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTop();
                  }}
                  className="inline-flex items-center gap-2.5 font-display font-bold text-xl tracking-[0.03em] text-white hover:opacity-85 transition-opacity whitespace-nowrap w-fit"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 64 64"
                    fill="none"
                    aria-hidden="true"
                    className="w-6 h-6 shrink-0"
                  >
                    <rect x="2" y="2" width="60" height="60" rx="14" fill="#09090b" />
                    <rect x="2" y="2" width="60" height="60" rx="14" stroke="#27272a" strokeWidth="2.5" />
                    <path
                      d="M21 46V18H44V24.5H28V29.5H39.5V36H28V46H21Z"
                      fill="#ffffff"
                    />
                    <rect x="40" y="40" width="6" height="6" rx="1.5" fill="#34d399" />
                  </svg>
                  <span>
                    FLAZZY<span className="text-neutral-500">.DE</span>
                  </span>
                </a>

                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-sm">
                  Software, Tools und Systeme aus eigener Hand – von modernen Web-Plattformen bis zur Linux-Infrastruktur.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-500">
                <span>Delbrück, Deutschland</span>
                <span aria-hidden="true" className="text-neutral-700">·</span>
                <a
                  href={`mailto:${DEFAULT_DATA.socials.email}`}
                  className="font-mono text-neutral-300 hover:text-emerald-400 transition-colors"
                >
                  {DEFAULT_DATA.socials.email}
                </a>
              </div>
            </div>

            {/* Structured Links Columns */}
            <nav
              aria-label="Footer-Navigation"
              className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8"
            >
              <div>
                <h3 className="text-xs font-medium text-neutral-500 mb-3.5">Bereiche</h3>
                <ul className="space-y-2.5 text-sm text-neutral-400">
                  <li>
                    <a href="#work" className="hover:text-white transition-colors inline-flex items-center py-0.5">
                      Projekte
                    </a>
                  </li>
                  <li>
                    <a href="#certificates" className="hover:text-white transition-colors inline-flex items-center py-0.5">
                      Zertifikate
                    </a>
                  </li>
                  <li>
                    <a href="#skills" className="hover:text-white transition-colors inline-flex items-center py-0.5">
                      Tech Stack
                    </a>
                  </li>
                  <li>
                    <a href="#contact" className="hover:text-white transition-colors inline-flex items-center py-0.5">
                      Kontakt
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openNewsletterModal(true)}
                      className="hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5 py-0.5 cursor-pointer"
                      id="footer-newsletter-btn"
                    >
                      <span>Newsletter</span>
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-medium text-neutral-500 mb-3.5">Plattformen</h3>
                <ul className="space-y-2.5 text-sm text-neutral-400">
                  <li>
                    <a
                      href="https://mcp.flazzy.de"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors inline-flex items-center gap-1 py-0.5"
                    >
                      <span>Flazzy MCP</span>
                      <ArrowUpRight size={13} className="text-neutral-600" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://toolbox.flazzy.de"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors inline-flex items-center gap-1 py-0.5"
                    >
                      <span>Flazzy Toolbox</span>
                      <ArrowUpRight size={13} className="text-neutral-600" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={DEFAULT_DATA.socials.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors inline-flex items-center gap-1 py-0.5"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight size={13} className="text-neutral-600" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://status.flazzy.de"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors inline-flex items-center gap-1 py-0.5"
                    >
                      <span>Systemstatus</span>
                      <ArrowUpRight size={13} className="text-neutral-600" />
                    </a>
                  </li>
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <h3 className="text-xs font-medium text-neutral-500 mb-3.5">Rechtliches &amp; Tools</h3>
                <ul className="space-y-2.5 text-sm text-neutral-400">
                  <li>
                    <button
                      type="button"
                      onClick={() => openLegal("impressum")}
                      className="hover:text-white transition-colors inline-flex items-center py-0.5 cursor-pointer"
                      id="footer-impressum-btn"
                    >
                      Impressum
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openLegal("datenschutz")}
                      className="hover:text-white transition-colors inline-flex items-center py-0.5 cursor-pointer"
                      id="footer-datenschutz-btn"
                    >
                      Datenschutz
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setIsCommandPaletteOpen(true)}
                      className="hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5 py-0.5 cursor-pointer"
                    >
                      <Search size={13} />
                      <span>Schnellsuche</span>
                    </button>
                  </li>
                </ul>
              </div>
            </nav>
          </div>

          {/* Bottom Legal Row */}
          <div className="pt-6 border-t border-neutral-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-neutral-500">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <p className="tabular-nums">
                © {new Date().getFullYear()} Flazzy.de · Odin Dreier
              </p>
              <BetterStackFooterBadge />
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <span>Nach oben</span>
              <ArrowUp size={13} />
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

      {/* Centered Newsletter Popup Modal */}
      <NewsletterModal
        isOpen={newsletterModalOpen}
        onClose={closeNewsletterModal}
        onOpenLegal={openLegal}
        onSubscribed={markNewsletterSubscribed}
        suspendClose={legalOpen}
      />

      {/* Centered Legal Modal (Impressum & Datenschutz) */}
      <LegalSection
        isOpen={legalOpen}
        activeTab={activeLegalTab}
        onClose={closeLegal}
        onTabChange={setActiveLegalTab}
      />

      {/* Global Quick Search & Section Navigation (Ctrl/Cmd+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        projects={DEFAULT_DATA.projects}
        onJumpToSection={jumpToSection}
        onOpenProject={(proj) => {
          openProjectModal(proj);
        }}
        onOpenNewsletter={() => openNewsletterModal(true)}
      />

      {/* Dismissible Bottom-Right Newsletter Mini-Prompt */}
      <NewsletterFloatingPrompt
        visible={showFloatingNewsletterPrompt}
        onOpen={() => openNewsletterModal(true)}
        onDismiss={dismissFloatingPrompt}
      />

      {/* Accessibility Control Panel (Bottom-Left) */}
      <AccessibilityMenu
        settings={a11y}
        onChange={onChangeA11y}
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
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-6 sm:right-6 z-40 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-neutral-900/90 border border-neutral-800 text-white shadow-2xl backdrop-blur-md hover:border-neutral-500 hover:bg-neutral-800 transition-colors cursor-pointer"
            aria-label="Nach oben scrollen"
            id="scroll-to-top"
          >
            <ArrowUp size={18} className="sm:w-5 sm:h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const [a11y, setA11y] = useState<AccessibilitySettings>(() => loadAccessibilitySettings());

  useEffect(() => {
    applyAccessibilityClasses(a11y);
  }, [a11y]);

  return (
    <MotionConfig reducedMotion={a11y.noMotion ? "always" : "user"}>
      <PortfolioPage a11y={a11y} onChangeA11y={setA11y} />
    </MotionConfig>
  );
}
