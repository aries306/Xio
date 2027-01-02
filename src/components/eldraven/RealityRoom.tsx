"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, BrainCircuit, Compass, FolderKanban, GitBranch, Orbit, Radio, Sparkles, Trash2, UserRound, WandSparkles } from "lucide-react";
import { EldravenWorld } from "./EldravenWorld";
import { getSupabaseBrowserClient } from "../../lib/supabase/browser";
import { useRealityStore } from "../../lib/eldraven/store";
import styles from "./RealityRoom.module.css";

type RoomKey = "now" | "next" | "projects" | "memory" | "intelligence" | "agents" | "learning" | "effect" | "identity";
type Row = Record<string, any>;
type RoverRole = "research" | "discovery" | "organization" | "planning" | "execution" | "monitoring" | "problem-solving";
const rooms: { key: RoomKey; label: string; icon: typeof Orbit; href: string }[] = [
  { key: "now", label: "The living reality", icon: Orbit, href: "/now" },
  { key: "next", label: "What comes next", icon: Compass, href: "/next" },
  { key: "projects", label: "Projects & action", icon: FolderKanban, href: "/projects" },
  { key: "memory", label: "TESSERA", icon: BrainCircuit, href: "/memory" },
  { key: "intelligence", label: "Discovery & knowledge", icon: GitBranch, href: "/intelligence" },
  { key: "agents", label: "ROVERS", icon: Radio, href: "/agents" },
  { key: "learning", label: "Learning", icon: Sparkles, href: "/learning" },
  { key: "effect", label: "Outcomes", icon: WandSparkles, href: "/effect" },
  { key: "identity", label: "Identity & presence", icon: UserRound, href: "/identity" },
];
const copy: Record<RoomKey, { overline: string; title: string; description: string }> = {
  now: { overline: "ELDRAVEN / PRESENT MOMENT", title: "What is alive right now?", description: "The current shape of your thoughts, their connections, and what may deserve your attention." },
  next: { overline: "ELDRAVEN / MOMENTUM", title: "The next meaningful move.", description: "A quiet place to decide what should happen next. Nothing is promoted to an action without your say." },
  projects: { overline: "ELDRAVEN / PROJECTS", title: "Work with its memory intact.", description: "Projects are living clusters of goals, decisions, evidence, and outcomes — not disconnected cards." },
  memory: { overline: "TESSERA / MEMORY FABRIC", title: "Remembered, never assumed.", description: "Your stored thoughts remain inspectable and removable. Scope and evidence matter as much as recall." },
  intelligence: { overline: "AETHREN / KNOWLEDGE", title: "See how things connect.", description: "Entities and relationships emerge from what you actually enter. Unconfirmed connections remain unresolved." },
  agents: { overline: "ROVERS / SPECIALIZED WORK", title: "Work that stays accountable.", description: "Run bounded planning tasks against your living reality. External actions remain outside scope until a verified capability is connected." },
  learning: { overline: "ELDRAVEN / LEARNING", title: "What is becoming knowledge?", description: "Review the ideas and memories worth keeping. Nothing is silently promoted to a permanent truth." },
  effect: { overline: "ELDRAVEN / OUTCOMES", title: "What actually changed?", description: "A trace of events recorded by the reality. Missing evidence stays missing; outcomes are never invented." },
  identity: { overline: "ELDRAVEN / PERSONAL IDENTITY", title: "Make this presence your own.", description: "Choose how your conversational presence is addressed and how the reality moves on your devices." },
};

export function RealityRoom({ room }: { room: RoomKey }) {
  const supabase = getSupabaseBrowserClient();
  const localEntities = useRealityStore(s => s.entities);
  const localEdges = useRealityStore(s => s.edges);
  const [email, setEmail] = useState<string | null>(null);
  const [memories, setMemories] = useState<Row[]>([]);
  const [rovers, setRovers] = useState<Row[]>([]);
  const [events, setEvents] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [task, setTask] = useState("");
  const [roverRole, setRoverRole] = useState<RoverRole>("planning");
  const [memoryDraft, setMemoryDraft] = useState("");
  const [presenceName, setPresenceName] = useState("VEA");
  const [motionLevel, setMotionLevel] = useState<"full" | "reduced" | "static">("full");

  async function refresh() {
    if (!supabase) return;
    const session = await supabase.auth.getSession();
    setEmail(session.data.session?.user.email || null);
    if (!session.data.session) return;
    const [m, r, e, p] = await Promise.all([
      supabase.from("memories").select("id,source,content,kind,occurred_at").order("occurred_at", { ascending: false }).limit(100),
      supabase.from("rovers").select("id,role,objective,status,result,created_at").order("created_at", { ascending: false }).limit(50),
      supabase.from("events").select("id,type,payload,created_at").order("created_at", { ascending: false }).limit(60),
      supabase.from("profiles").select("presence_name,motion_level").eq("user_id", session.data.session.user.id).maybeSingle(),
    ]);
    if (m.data) setMemories(m.data);
    if (r.data) setRovers(r.data);
    if (e.data) setEvents(e.data);
    if (p.data) { setPresenceName(p.data.presence_name || "VEA"); setMotionLevel(p.data.motion_level || "full"); useRealityStore.getState().setRenderer(0, (p.data.motion_level || "full").toUpperCase() as "FULL" | "REDUCED" | "STATIC"); }
    if (m.error || r.error || e.error) setMessage("Some cloud records could not be loaded. Local reality remains available.");
  }
  useEffect(() => {
    void refresh();
    if (!supabase) return;
    const channel = supabase.channel("eldraven-room-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "memories" }, () => { void refresh(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "rovers" }, () => { void refresh(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "events" }, () => { void refresh(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "entities" }, () => { void refresh(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => { void refresh(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [supabase]);

  const title = copy[room];
  const entities = useMemo(() => room === "projects" ? localEntities.filter(e => e.kind === "project") : room === "learning" ? localEntities.filter(e => e.kind === "goal" || e.kind === "memory") : localEntities, [localEntities, room]);
  const links = rooms.filter(r => r.key !== room);

  async function addMemory(event: FormEvent) {
    event.preventDefault();
    const text = memoryDraft.trim();
    if (!text || !supabase) return;
    setBusy(true);
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) { setMessage("Sign in from the main reality to save memories across devices."); setBusy(false); return; }
    const { error } = await supabase.from("memories").insert({ user_id: session.session.user.id, source: "user", content: text, kind: "thought" });
    setMessage(error ? "This memory could not be saved." : "Memory placed in TESSERA.");
    if (!error) setMemoryDraft("");
    await refresh(); setBusy(false);
  }

  async function removeMemory(id: string) {
    if (!supabase || !window.confirm("Permanently delete this memory? This cannot be undone.")) return;
    const { error } = await supabase.from("memories").delete().eq("id", id);
    setMessage(error ? "The memory could not be deleted." : "Memory deleted.");
    await refresh();
  }

  async function saveIdentity(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) { setMessage("Sign in to save identity across devices."); return; }
    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({ user_id: session.session.user.id, presence_name: presenceName.trim() || "VEA", motion_level: motionLevel }, { onConflict: "user_id" });
    if (!error) useRealityStore.getState().setRenderer(0, motionLevel.toUpperCase() as "FULL" | "REDUCED" | "STATIC");
    setMessage(error ? "Identity settings could not be saved." : "Your presence identity and motion preference have been saved.");
    setBusy(false);
  }

  async function proposeRover(event: FormEvent) {
    event.preventDefault();
    const objective = task.trim();
    if (!objective || !supabase) return;
    setBusy(true);
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) { setMessage("Sign in to create durable ROVER tasks."); setBusy(false); return; }
    const { error } = await supabase.from("rovers").insert({ user_id: session.session.user.id, role: roverRole, objective, status: "proposed" });
    setMessage(error ? "The ROVER task could not be saved." : "Task proposed. It will not run until you authorize it.");
    if (!error) setTask("");
    await refresh(); setBusy(false);
  }

  async function runRover(id: string) {
    if (!supabase || busy) return;
    setBusy(true); setMessage("ROVER is working on a bounded in-reality plan…");
    try {
      const { data: session } = await supabase.auth.getSession();
      const token = session.session?.access_token;
      if (!token) throw new Error("Sign in before authorizing a ROVER.");
      const response = await fetch("/api/rovers/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ roverId: id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The ROVER could not complete this task.");
      setMessage("ROVER completed an execution brief and saved its artifact to the task.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The ROVER task could not run.");
    } finally { await refresh(); setBusy(false); }
  }

  return <main className={styles.room}>
    <EldravenWorld room={room} />
    <div className={styles.shade} />
    <header className={styles.header}>
      <Link href="/" className={styles.brand}><span className={styles.orb}/><span><b>NOCTHARIS</b><small>ELDRAVEN</small></span></Link>
      <div className={styles.identity}>{email ? email : "LOCAL REALITY"} <span className={styles.pulse}/></div>
    </header>
    <aside className={styles.nav}>
      <span className={styles.navLabel}>SPACES WITHIN THE REALITY</span>
      {rooms.map(item => { const Icon = item.icon; return <Link key={item.key} href={item.href} className={item.key === room ? styles.active : ""}><Icon size={15}/><span>{item.label}</span></Link>; })}
      <Link href="/" className={styles.return}><ArrowLeft size={14}/> Return to the presence</Link>
    </aside>
    <section className={styles.content}>
      <div className={styles.kicker}><Sparkles size={13}/>{title.overline}</div>
      <h1>{title.title}</h1>
      <p className={styles.description}>{title.description}</p>
      <div className={styles.status}>{email ? "CLOUD MEMORY CONNECTED" : "DEVICE MEMORY ONLY"} <span>·</span> {localEntities.length} THOUGHTS <span>·</span> {localEdges.length} CONNECTIONS</div>
      {message && <div className={styles.notice}>{message}<button onClick={() => setMessage("")}>×</button></div>}

      {room === "memory" && <form className={styles.form} onSubmit={addMemory}><input value={memoryDraft} onChange={e => setMemoryDraft(e.target.value)} placeholder="A thought worth keeping…" maxLength={4000}/><button disabled={busy || !memoryDraft.trim()}><ArrowUpRight size={17}/></button></form>}
      {room === "agents" && <form className={styles.form} onSubmit={proposeRover}><select value={roverRole} onChange={e => setRoverRole(e.target.value as RoverRole)} aria-label="ROVER specialization"><option value="research">Research</option><option value="discovery">Discovery</option><option value="organization">Organization</option><option value="planning">Planning</option><option value="execution">Execution handoff</option><option value="monitoring">Monitoring</option><option value="problem-solving">Problem solving</option></select><input value={task} onChange={e => setTask(e.target.value)} placeholder="Give this ROVER an objective…" maxLength={2000}/><button disabled={busy || !task.trim()}><ArrowUpRight size={17}/></button></form>}
      {room === "identity" && <form className={styles.form} onSubmit={saveIdentity}><input value={presenceName} onChange={e => setPresenceName(e.target.value)} placeholder="Presence name" maxLength={40} aria-label="Presence name"/><select value={motionLevel} onChange={e => setMotionLevel(e.target.value as "full" | "reduced" | "static")} aria-label="Motion level"><option value="full">Full motion</option><option value="reduced">Reduced motion</option><option value="static">Static, interactive fallback</option></select><button disabled={busy || !presenceName.trim()}><ArrowUpRight size={17}/></button></form>}

      <div className={styles.records}>
        {room === "memory" ? memories.length ? memories.map(m => <article key={m.id} className={styles.record}><div><span className={styles.recordType}>{m.kind} / {m.source}</span><p>{m.content}</p><small>{new Date(m.occurred_at).toLocaleString()}</small></div><button className={styles.delete} onClick={() => void removeMemory(m.id)} aria-label="Delete memory"><Trash2 size={15}/></button></article>) : <Empty text={email ? "No cloud memories have been recorded yet." : "Sign in to inspect cloud memories. Device thoughts remain on the main reality."}/> : null}
        {room === "agents" ? rovers.length ? rovers.map(r => <article key={r.id} className={styles.record}><div><span className={styles.recordType}>ROVER / {r.status.toUpperCase()}</span><p>{r.objective}</p>{r.result?.artifact && <div className={styles.roverArtifact}><strong>{r.result.artifact.title}</strong><ol>{r.result.artifact.steps?.map((step: Row) => <li key={step.order}><b>{step.action}</b><span>{step.detail}</span></li>)}</ol><small>{r.result.artifact.scope}</small></div>}{r.result?.reason && <small>{r.result.reason}</small>}</div>{(r.status === "proposed" || r.status === "authorized") && <button className={styles.smallAction} disabled={busy} onClick={() => void runRover(r.id)}>AUTHORIZE &amp; RUN</button>}</article>) : <Empty text={email ? "No ROVER tasks yet. Propose a bounded objective above." : "Sign in to create durable ROVER tasks."}/> : null}
        {room === "effect" ? events.length ? events.map(e => <article key={e.id} className={styles.record}><div><span className={styles.recordType}>{e.type}</span><p>{JSON.stringify(e.payload)}</p><small>{new Date(e.created_at).toLocaleString()}</small></div></article>) : <Empty text="No recorded events yet. As thoughts are entered and connections are created, their trace appears here."/> : null}
      {room === "identity" && <div className={styles.connections}><h2>Presence identity</h2><p>The presence is the voice and recognizable companion you meet. AETHREN remains the intelligence beneath it.</p><p>Current presence: <strong>{presenceName || "VEA"}</strong></p><p>Motion mode: <strong>{motionLevel}</strong></p></div>}
        {["now","next","projects","intelligence","learning"].includes(room) ? entities.length ? entities.map(e => <article key={e.id} className={styles.record}><div><span className={styles.recordType}>{e.kind.toUpperCase()} / SALIENCE {Math.round(e.salience * 100)}%</span><p>{e.label}</p><small>{e.summary}</small></div></article>) : <Empty text="This space is quiet. Bring a thought into ELDRAVEN and it will take form here."/> : null}
      </div>
      {room === "intelligence" && localEdges.length > 0 && <section className={styles.connections}><h2>Connections grounded in your words</h2>{localEdges.map(edge => <p key={edge.id}>{entities.find(e => e.id === edge.from_id)?.label || "A thought"} <span>→ {edge.relation} →</span> {entities.find(e => e.id === edge.to_id)?.label || "an outcome"} <small>{edge.evidence}</small></p>)}</section>}
      <div className={styles.nextRooms}><span>MOVE THROUGH ELDRAVEN</span>{links.slice(0,4).map(link => <Link key={link.key} href={link.href}>{link.label}<ArrowUpRight size={13}/></Link>)}</div>
    </section>
    <footer className={styles.footer}>A LIVING REALITY, NOT A COLLECTION OF DASHBOARDS <span>FOUNDATIONAL INTELLIGENCE · AETHREN</span></footer>
  </main>;
}

function Empty({ text }: { text: string }) { return <div className={styles.empty}><span>✧</span><p>{text}</p></div>; }
