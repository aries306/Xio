import React from "react";
import { ArrowUpRight, CircleDot, LockKeyhole, Mic2 } from "lucide-react";
import styles from "./SiteShell.module.css";

type View = "now" | "next" | "projects" | "memory" | "intelligence" | "agents" | "learning" | "effect";

const nav: Array<{ key: View; label: string; href: string }> = [
  { key: "now", label: "Now", href: "/now" },
  { key: "next", label: "Next", href: "/next" },
  { key: "projects", label: "Projects", href: "/projects" },
  { key: "memory", label: "Memory", href: "/memory" },
  { key: "intelligence", label: "Intelligence", href: "/intelligence" },
  { key: "agents", label: "Entities", href: "/agents" },
  { key: "learning", label: "Learning", href: "/learning" },
  { key: "effect", label: "Effect", href: "/effect" },
];

export function SiteShell({ active, children, eyebrow, title, description }: { active: View; children: React.ReactNode; eyebrow: string; title: React.ReactNode; description: string }) {
  return (
    <main className={styles.shell}>
      <header className={styles.topbar}>
        <a className={styles.brand} href="/" aria-label="NOCTHARIS home">
          <span className={styles.mark}><span /></span>
          <span><strong>NOCTHARIS</strong><small>ELDRAVEN</small></span>
        </a>
        <nav className={styles.nav} aria-label="Command center">
          {nav.map((item) => <a key={item.key} className={active === item.key ? styles.active : ""} href={item.href}>{item.label}</a>)}
        </nav>
        <div className={styles.actions}>
          <span className={styles.private}><LockKeyhole size={13} /> Private by design</span>
          <a className={styles.talkButton} href="/intelligence">Meet the presence <Mic2 size={14} /></a>
        </div>
      </header>
      <section className={styles.pageHead}>
        <div>
          <div className={styles.eyebrow}><CircleDot size={9} /> {eyebrow}</div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className={styles.pageIndex}>ZY / 0{nav.findIndex((item) => item.key === active) + 1}</div>
      </section>
      <div className={styles.content}>{children}</div>
      <footer className={styles.footer}>
        <a className={styles.brand} href="/"><span className={styles.mark}><span /></span><span><strong>NOCTHARIS</strong><small>ELDRAVEN</small></span></a>
        <span>ELDRAVEN — a living reality, with AETHREN beneath it and a presence beside you.</span>
        <a href="/intelligence">Meet the presence <ArrowUpRight size={13} /></a>
      </footer>
    </main>
  );
}
