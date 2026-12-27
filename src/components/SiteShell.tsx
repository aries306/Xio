"use client";

import React, { useState } from "react";
import { ArrowUpRight, CircleDot, LockKeyhole, Menu, Mic2, X } from "lucide-react";
import styles from "./SiteShell.module.css";

type View = "now" | "next" | "projects" | "memory" | "intelligence" | "agents" | "learning" | "effect";
const nav: Array<{ key: View; label: string; href: string; hint: string }> = [
  { key: "now", label: "The Moment", href: "/now", hint: "What is alive now" },
  { key: "next", label: "Possibilities", href: "/next", hint: "Choose a next movement" },
  { key: "projects", label: "Worlds of Work", href: "/projects", hint: "Projects and creations" },
  { key: "memory", label: "Memory", href: "/memory", hint: "Traces worth keeping" },
  { key: "intelligence", label: "AETHREN", href: "/intelligence", hint: "Evidence and understanding" },
  { key: "agents", label: "Entities", href: "/agents", hint: "Bounded work and actions" },
  { key: "learning", label: "Learning", href: "/learning", hint: "Knowledge taking shape" },
  { key: "effect", label: "Consequences", href: "/effect", hint: "What changed" },
];

export function SiteShell({ active, children, eyebrow, title, description }: { active: View; children: React.ReactNode; eyebrow: string; title: React.ReactNode; description: string }) {
  const [open, setOpen] = useState(false);
  const current = nav.find(item => item.key === active)!;
  return (
    <main className={styles.shell}>
      <div className={styles.atmosphere} aria-hidden="true"><i/><i/><i/><span/><b/></div>
      <header className={styles.topbar}>
        <a className={styles.brand} href="/" aria-label="Return to ELDRAVEN arrival"><span className={styles.mark}><span/></span><span><strong>NOCTHARIS</strong><small>ELDRAVEN</small></span></a>
        <div className={styles.location}><CircleDot size={10}/><span>{current.label.toUpperCase()}</span><i/> <small>REALITY ACTIVE</small></div>
        <div className={styles.actions}><span className={styles.private}><LockKeyhole size={12}/> PRIVATE BY DESIGN</span><a className={styles.talkButton} href="/intelligence"><Mic2 size={14}/> Speak with the presence</a><button className={styles.menuButton} onClick={()=>setOpen(v=>!v)} aria-expanded={open} aria-label={open?"Close pathways":"Explore pathways"}>{open?<X size={17}/>:<Menu size={17}/>}<span>{open?"CLOSE":"PATHWAYS"}</span></button></div>
      </header>
      {open&&<nav className={styles.pathways} aria-label="Explore ELDRAVEN">{nav.map((item,i)=><a key={item.key} href={item.href} className={active===item.key?styles.pathActive:""}><span>0{i+1}</span><strong>{item.label}</strong><small>{item.hint}</small><ArrowUpRight size={14}/></a>)}</nav>}
      <section className={styles.pageHead}>
        <div className={styles.eyebrow}><CircleDot size={9}/>{eyebrow}</div>
        <div className={styles.headLine}><h1>{title}</h1><span className={styles.pageIndex}>PATH / 0{nav.findIndex(item=>item.key===active)+1}</span></div>
        <p>{description}</p>
      </section>
      <div className={styles.content}>{children}</div>
      <footer className={styles.footer}><span>ELDRAVEN — A LIVING INTELLIGENT REALITY</span><span>AETHREN / FOUNDATIONAL INTELLIGENCE</span><a href="/">RETURN TO ARRIVAL <ArrowUpRight size={12}/></a></footer>
    </main>
  );
}
