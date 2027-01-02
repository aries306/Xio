"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, AudioLines, LockKeyhole, Mic, MicOff, Sparkles, Volume2, VolumeX } from "lucide-react";
import { EldravenWorld } from "./EldravenWorld";
import { getSupabaseBrowserClient } from "../../lib/supabase/browser";
import { useRealityStore } from "../../lib/eldraven/store";

type SpeechRecognitionLike = { lang: string; interimResults: boolean; continuous: boolean; onresult: ((event: any) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void; stop: () => void };
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };

export function EldravenEntry() {
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [presenceName, setPresenceName] = useState("VEA");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [listening, setListening] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState("");
  const [introOpen, setIntroOpen] = useState(false);
  const [introStarted, setIntroStarted] = useState(false);
  const [introLine, setIntroLine] = useState("There you are!!");
  const voiceTimerRef = useRef<number | null>(null);
  const introTimersRef = useRef<number[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const supabase = getSupabaseBrowserClient();
  const entities = useRealityStore(state => state.entities);
  const activity = useRealityStore(state => state.activity);
  const drawCalls = useRealityStore(state => state.drawCalls);
  const rendererTier = useRealityStore(state => state.rendererTier);
  const selectedId = useRealityStore(state => state.selectedId);
  const addIntake = useRealityStore(state => state.addIntake);
  const setActivity = useRealityStore(state => state.setActivity);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => { if (alive) { setUserEmail(data.session?.user.email || null); if (data.session?.access_token) void loadRemote(data.session.access_token); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email || null);
      if (session?.user) void loadRemote(session.access_token);
    });
    let syncTimer: number | undefined;
    const refreshFromCloud = () => {
      window.clearTimeout(syncTimer);
      syncTimer = window.setTimeout(() => {
        void supabase.auth.getSession().then(({ data }) => {
          if (data.session?.access_token) void loadRemote(data.session.access_token);
        });
      }, 180);
    };
    const realtime = supabase.channel("eldraven-reality-continuity")
      .on("postgres_changes", { event: "*", schema: "public", table: "entities" }, refreshFromCloud)
      .on("postgres_changes", { event: "*", schema: "public", table: "edges" }, refreshFromCloud)
      .on("postgres_changes", { event: "*", schema: "public", table: "memories" }, refreshFromCloud)
      .on("postgres_changes", { event: "*", schema: "public", table: "rovers" }, refreshFromCloud)
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, refreshFromCloud)
      .subscribe();
    const onOnline = () => { void supabase.auth.getSession().then(({ data }) => { if (data.session?.access_token) void loadRemote(data.session.access_token); }); };
    window.addEventListener("online", onOnline);
    return () => {
      alive = false;
      window.clearTimeout(syncTimer);
      window.removeEventListener("online", onOnline);
      listener.subscription.unsubscribe();
      void supabase.removeChannel(realtime);
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, [supabase]);

  useEffect(() => {
    const selected = entities.find(entity => entity.id === selectedId);
    setSelectedLabel(selected?.label || "");
  }, [entities, selectedId]);

  async function loadRemote(token: string) {
    if (!supabase) return;
    const [entityResult, edgeResult, profileResult] = await Promise.all([
      supabase.from("entities").select("id,kind,label,summary,salience,created_at").order("created_at", { ascending: false }).limit(250),
      supabase.from("edges").select("id,from_id,to_id,relation,strength,evidence").limit(500),
      supabase.from("profiles").select("presence_name,motion_level").maybeSingle(),
    ]);
    if (entityResult.data) addIntake(entityResult.data as any, (edgeResult.data || []) as any);
    if (profileResult.data) {
      setPresenceName(profileResult.data.presence_name || "VEA");
      useRealityStore.getState().setRenderer(0, (profileResult.data.motion_level || "full").toUpperCase() as "FULL" | "REDUCED" | "STATIC");
    }
    const pending = useRealityStore.getState().pending.slice();
    for (const item of pending) {
      const result = await submitIntake(item.text, token);
      if (result?.persistence === "supabase") useRealityStore.getState().removeQueued(item.text);
    }
  }

  async function submitIntake(text: string, token?: string, speak = false, channel: "text" | "voice" = "text") {
    const response = await fetch("/api/aethren/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ text, channel }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The thought could not be placed.");
    addIntake(data.entities || [], data.edges || []);
    if (data.persistence !== "supabase") useRealityStore.getState().queueIntake(text);
    const responseText = data.reply || "A new thought has entered the reality.";
    setReply(responseText);
    if (speak && voiceEnabled && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(responseText);
      utterance.rate = 0.96; utterance.pitch = 1.02;
      window.speechSynthesis.speak(utterance);
    }
    setActivity("discovery");
    window.setTimeout(() => setActivity("idle"), 1800);
    return data;
  }

  async function sendThought(event?: FormEvent) {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setDraft(""); setNotice(""); setBusy(true); setActivity("thinking");
    try {
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      await submitIntake(text, session?.access_token);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Connection interrupted. Your local reality is still available.");
      useRealityStore.getState().queueIntake(text);
    } finally { setBusy(false); if (useRealityStore.getState().activity === "thinking") setActivity("idle"); }
  }

  async function requestLink(event: FormEvent) {
    event.preventDefault();
    if (!supabase) { setAuthMessage("Email sign-in is not configured yet. Your thoughts are still saved on this device."); return; }
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.origin } });
    setAuthMessage(error ? error.message : "A sign-in link is on its way. Open it on this device to sync your reality.");
  }

  async function sendVoiceThought(text: string) {
    if (!text.trim() || busy) return;
    if (voiceTimerRef.current !== null) window.clearTimeout(voiceTimerRef.current);
    voiceTimerRef.current = null;
    recognitionRef.current?.stop();
    setListening(false);
    setDraft(""); setNotice(""); setBusy(true); setActivity("thinking");
    try {
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      await submitIntake(text.trim(), session?.access_token, true, "voice");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The voice connection was interrupted.");
      useRealityStore.getState().queueIntake(text.trim());
    } finally { setBusy(false); setActivity("idle"); }
  }

  function toggleListening() {
    if (listening) {
      if (voiceTimerRef.current !== null) window.clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
      recognitionRef.current?.stop(); setListening(false); return;
    }
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) { setNotice("Voice input is not supported in this browser. You can still bring a thought by typing."); return; }
    window.speechSynthesis?.cancel();
    const recognition = new Recognition();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = event => {
      const transcript = Array.from(event.results as ArrayLike<any>).map(result => result[0].transcript).join(" ").trim();
      setDraft(transcript);
      if (voiceTimerRef.current !== null) window.clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = window.setTimeout(() => {
        voiceTimerRef.current = null;
        recognition.stop();
        setListening(false);
        void sendVoiceThought(transcript);
      }, 1350);
    };
    recognition.onerror = () => {
      if (voiceTimerRef.current !== null) window.clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
      setListening(false);
      setActivity("idle");
      setNotice("Microphone access was interrupted. Check your browser permission and try again.");
    };
    recognition.onend = () => {
      setListening(false);
      if (useRealityStore.getState().activity === "listening") setActivity("idle");
    };
    recognitionRef.current = recognition;
    try { recognition.start(); setListening(true); setActivity("listening"); } catch { setNotice("The microphone could not start."); }
  }

  function speakReply() {
    if (!voiceEnabled || !reply || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(reply);
    utterance.rate = 0.96; utterance.pitch = 1.02;
    window.speechSynthesis.speak(utterance);
  }

  return <main className="eldraven-shell">
    <EldravenWorld/>
    <header className="reality-header">
      <a className="reality-brand" href="/" aria-label="NOCTHARIS ELDRAVEN"><span className="brand-orbit"><i/></span><span><strong>NOCTHARIS</strong><small>ELDRAVEN</small></span></a>
      <div className="reality-signal"><i className={activity !== "idle" ? "signal-active" : ""}/><span>{activity === "thinking" ? "AETHREN IS CONNECTING THOUGHTS" : activity === "listening" ? "LISTENING" : "THE REALITY IS AWAKE"}</span></div>
      <nav className="reality-nav" aria-label="Spaces within ELDRAVEN"><Link href="/now">REALITY</Link><Link href="/next">NEXT</Link><Link href="/projects">PROJECTS</Link><Link href="/memory">TESSERA</Link><Link href="/intelligence">DISCOVERY</Link><Link href="/agents">ROVERS</Link><Link href="/learning">LEARNING</Link><Link href="/effect">OUTCOMES</Link><Link href="/identity">IDENTITY</Link></nav>
      <div className="header-actions">
        <span className="render-readout">{rendererTier} · {drawCalls} CALLS</span>
        <button className="icon-action" onClick={() => setVoiceEnabled(value => !value)} aria-label={voiceEnabled ? "Mute voice" : "Enable voice"}>{voiceEnabled ? <Volume2 size={16}/> : <VolumeX size={16}/>}</button>
        <button className="identity-action" onClick={() => setAuthOpen(true)}><LockKeyhole size={13}/>{userEmail ? userEmail.split("@")[0] : "SYNC REALITY"}</button>
      </div>
    </header>

    <section className="arrival-copy">
      <div className="arrival-kicker"><Sparkles size={12}/> YOUR PERSONAL INTELLIGENCE</div>
      <h1>{entities.length ? <>A thought<br/><em>takes form.</em></> : <>There you<br/><em>are.</em></>}</h1>
      <p>{entities.length ? "Your ideas are beginning to connect. Follow the light." : "Bring me the thought. I'll help you see what it means — and what it could become."}</p>
      <div className="reality-coordinates"><span>NOCTHARIS / ELDRAVEN</span><span>FOUNDATIONAL INTELLIGENCE · AETHREN</span></div>
    </section>

    {selectedLabel && <div className="selected-entity"><span>IN THE REALITY</span><strong>{selectedLabel}</strong><button onClick={() => useRealityStore.getState().select(null)} aria-label="Close selected entity">×</button></div>}

    <section className="thought-zone">
      {reply && <div className="thought-response"><span>{presenceName.toUpperCase()}</span><p>{reply}</p><button onClick={speakReply} aria-label="Speak response"><AudioLines size={15}/></button></div>}
      {notice && <div className="thought-notice">{notice}<button onClick={() => setNotice("")}>×</button></div>}
      <form className="thought-composer" onSubmit={sendThought}>
        <span className="composer-sigil">✳</span>
        <textarea ref={inputRef} value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendThought(); } }} rows={1} maxLength={4000} placeholder={listening ? "Your voice is becoming a thought…" : "What's on your mind?"} aria-label="Bring a thought into ELDRAVEN"/>
        <button type="button" className={listening ? "mic-action mic-live" : "mic-action"} onClick={toggleListening} aria-label={listening ? "Stop listening" : "Speak"}>{listening ? <MicOff size={18}/> : <Mic size={18}/>}</button>
        <button type="submit" className="send-action" disabled={!draft.trim() || busy} aria-label="Place thought">{busy ? <span className="working-dots">···</span> : <ArrowUpRight size={20}/>}</button>
      </form>
      <div className="composer-caption"><span>{entities.length} {entities.length === 1 ? "THOUGHT" : "THOUGHTS"} IN YOUR REALITY</span><span>{busy ? "WEAVING CONNECTIONS" : listening ? "VOICE INPUT ACTIVE" : "YOUR WORDS SHAPE WHAT HAPPENS NEXT"}</span></div>
    </section>

    <footer className="reality-footer"><span>NOT A PLACE TO VISIT. A REALITY TO ENTER.</span><span>{presenceName.toUpperCase()} · YOUR CONVERSATIONAL PRESENCE</span></footer>

    {introOpen && <div className="arrival-intro" role="dialog" aria-modal="true" aria-label="ELDRAVEN arrival"><div className="intro-star"/><div className="intro-copy"><span className="arrival-kicker">NOCTHARIS / ELDRAVEN</span><h2>{introLine}</h2>{!introStarted ? <button onClick={() => { setIntroStarted(true); const lines = ["There you are!!", "You are finally here!", "I’ve been waiting for you to arrive.", "Welcome.", "What’s on your mind?", "Let’s see… what could it become?"]; const pauses = [0, 3300, 6900, 11600, 15700, 20500]; lines.forEach((line, index) => { const timer = window.setTimeout(() => { setIntroLine(line); if (window.speechSynthesis) { const utterance = new SpeechSynthesisUtterance(line); utterance.rate = index < 3 ? 0.88 : 0.94; utterance.pitch = 1.02; window.speechSynthesis.speak(utterance); } }, pauses[index]); introTimersRef.current.push(timer); }); const finish = window.setTimeout(() => { setIntroOpen(false); try { localStorage.setItem("eldraven-arrival-complete", "1"); } catch {} }, 26000); introTimersRef.current.push(finish); }}>ENTER ELDRAVEN <ArrowUpRight size={16}/></button> : <p>The reality is taking shape around you.</p>}<button className="intro-skip" onClick={() => { introTimersRef.current.forEach(window.clearTimeout); window.speechSynthesis?.cancel(); setIntroOpen(false); try { localStorage.setItem("eldraven-arrival-complete", "1"); } catch {} }}>SKIP ARRIVAL</button></div></div>}

    {authOpen && <div className="arrival-auth" role="dialog" aria-modal="true" aria-label="Sync your reality">
      <div className="auth-atmosphere"/>
      <button className="auth-close" onClick={() => setAuthOpen(false)} aria-label="Close sign in">×</button>
      <div className="auth-content"><span className="arrival-kicker"><LockKeyhole size={12}/> CONTINUITY ACROSS DEVICES</span><h2>Keep what<br/><em>you discover.</em></h2><p>One link. Your reality follows you.</p>
        <form onSubmit={requestLink}><label htmlFor="reality-email">YOUR EMAIL</label><input id="reality-email" type="email" value={email} onChange={event => setEmail(event.target.value)} required placeholder="you@example.com"/><button type="submit">SEND MY SIGN-IN LINK <ArrowUpRight size={16}/></button></form>
        {authMessage && <div className="auth-message">{authMessage}</div>}
      </div>
    </div>}
  </main>;
}
