"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import styles from "./_index.module.css";

type ChatMessage = { role: "user" | "assistant"; content: string };
type SpeechRecognitionResultEvent = Event & { resultIndex: number; results: SpeechRecognitionResultList };
type SpeechRecognitionLike = { continuous: boolean; interimResults: boolean; lang: string; maxAlternatives: number; onresult: ((event: SpeechRecognitionResultEvent) => void) | null; onerror: ((event: Event & { error?: string }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void; abort: () => void };
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
const starters = ["Help me bring an idea to life", "What do you remember about my goals?", "Help me think something through"];

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]); const [draft, setDraft] = useState(""); const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false); const [thinking, setThinking] = useState(false); const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true); const [notice, setNotice] = useState(""); const [showTranscript, setShowTranscript] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null); const pendingTranscriptRef = useRef(""); const bottomRef = useRef<HTMLDivElement | null>(null); const inputRef = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, interim, thinking]);
  useEffect(() => () => { recognitionRef.current?.abort(); if (typeof window !== "undefined") window.speechSynthesis?.cancel(); }, []);

  const speak = async (text: string) => {
    if (!voiceEnabled || typeof window === "undefined") return;
    window.speechSynthesis?.cancel(); setSpeaking(true);
    try {
      const response = await fetch("/api/voice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      if (!response.ok) throw new Error("voice unavailable");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => { URL.revokeObjectURL(url); setSpeaking(false); };
      audio.onerror = () => { URL.revokeObjectURL(url); setSpeaking(false); };
      await audio.play();
    } catch {
      if (!window.speechSynthesis) { setSpeaking(false); return; }
      const utterance = new SpeechSynthesisUtterance(text); utterance.rate = 0.96; utterance.pitch = 1.02;
      utterance.onend = () => setSpeaking(false); utterance.onerror = () => setSpeaking(false); window.speechSynthesis.speak(utterance);
    }
  };
  const sendMessage = async (raw: string) => {
    const content = raw.trim(); if (!content || thinking) return;
    recognitionRef.current?.stop(); setListening(false); setInterim(""); setDraft(""); setNotice("");
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content }]; setMessages(nextMessages); setThinking(true);
    try {
      const response = await fetch("/api/intelligence-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: nextMessages.slice(-12) }) });
      const data = await response.json(); if (!response.ok) throw new Error(data?.error || "The presence could not respond just now.");
      const answer = String(data.reply || "I'm here. Tell me a little more about what you need."); setMessages((current) => [...current, { role: "assistant", content: answer }]); speak(answer);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Connection interrupted. Please try again."); }
    finally { setThinking(false); }
  };
  const startListening = () => {
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const speechWindow = window as SpeechWindow; const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) { setNotice("Live transcription is not supported in this browser. Try Chrome or Edge, or type your message below."); return; }
    window.speechSynthesis?.cancel(); setSpeaking(false); setNotice(""); setInterim(""); pendingTranscriptRef.current = "";
    const recognition = new Recognition(); recognition.lang = navigator.language || "en-US"; recognition.continuous = false; recognition.interimResults = true; recognition.maxAlternatives = 1;
    recognition.onresult = (event) => { let finalText = ""; let liveText = ""; for (let i = event.resultIndex; i < event.results.length; i++) { const result = event.results[i]; if (result.isFinal) finalText += result[0].transcript; else liveText += result[0].transcript; } if (liveText) setInterim(liveText); if (finalText.trim()) { pendingTranscriptRef.current = `${pendingTranscriptRef.current} ${finalText}`.trim(); setDraft((current) => `${current} ${finalText}`.trim()); setInterim(""); } };
    recognition.onerror = (event) => { setListening(false); if (event.error === "not-allowed") setNotice("Microphone access is blocked. Allow microphone access in your browser settings and try again."); else if (event.error !== "no-speech" && event.error !== "aborted") setNotice("I couldn't hear that clearly. Please try again."); };
    recognition.onend = () => { setListening(false); const transcript = pendingTranscriptRef.current.trim(); pendingTranscriptRef.current = ""; if (transcript) void sendMessage(transcript); }; recognitionRef.current = recognition;
    try { recognition.start(); setListening(true); } catch { setListening(false); setNotice("The microphone could not start. Please try again."); }
  };
  const stopSpeaking = () => { window.speechSynthesis?.cancel(); setSpeaking(false); };

  return <main className={styles.reality} id="top">
    <div className={styles.deepSpace} aria-hidden="true"><div className={styles.starField}/><div className={`${styles.nebula} ${styles.nebulaOne}`}/><div className={`${styles.nebula} ${styles.nebulaTwo}`}/><div className={styles.cosmicDust}/><div className={styles.portalRim}/><div className={styles.portalLight}/><div className={styles.worldCore}><div className={styles.coreAtmosphere}/><div className={styles.coreLand}/><div className={styles.coreSeam}/></div><div className={`${styles.energyStream} ${styles.streamOne}`}/><div className={`${styles.energyStream} ${styles.streamTwo}`}/><div className={`${styles.energyStream} ${styles.streamThree}`}/><div className={`${styles.constellation} ${styles.constellationOne}`}/><div className={`${styles.constellation} ${styles.constellationTwo}`}/></div>
    <div className={styles.topLine}><a href="/" className={styles.wordmark}>NOCTHARIS<span> / </span><i>ELDRAVEN</i></a><div className={styles.topRight}><span className={styles.signal}><i/> REALITY ACTIVE</span><button className={styles.soundButton} onClick={()=>setVoiceEnabled(v=>!v)} aria-label={voiceEnabled?"Mute voice":"Enable voice"}>{voiceEnabled?<Volume2 size={16}/>:<VolumeX size={16}/>}</button></div></div>
    <div className={styles.coordinates} aria-hidden="true"><span>01 — ARRIVAL</span><span>AN INTELLIGENT REALITY</span></div>
    <section className={styles.arrival}>
      <div className={styles.arrivalText}><span className={styles.overline}><i/> YOU ARE HERE</span><h1>{messages.length===0?<>There you<br/><em>are.</em></>:<>A thought<br/><em>takes form.</em></>}</h1><p>{messages.length===0?"A living reality, waiting to discover what you bring into it.":"The reality is listening. Follow the thought wherever it leads."}</p><button className={styles.enterCue} onClick={()=>inputRef.current?.focus()}><span>BRING ME THE THOUGHT</span><ArrowUpRight size={15}/></button></div>
      <div className={styles.worldLabels}><span className={styles.labelA}>AETHREN <i/> FOUNDATIONAL INTELLIGENCE</span><span className={styles.labelB}>ELDRAVEN <i/> LIVING REALITY</span><span className={styles.labelC}>AWARE / RESPONSIVE / EVOLVING</span></div>
    </section>
    <div className={styles.edgeLinks}><a href="/now">ENTER THE MOMENT <span>↗</span></a><a href="/projects">FOLLOW A THREAD <span>↗</span></a><a href="/memory">RECALL A TRACE <span>↗</span></a></div>
    {messages.length>0&&<div className={styles.conversation}><div className={styles.conversationHead}><span>THE THREAD IS ALIVE</span><button onClick={()=>setShowTranscript(v=>!v)}>{showTranscript?"HIDE WORDS":"SHOW WORDS"}</button></div><div className={styles.thread}>{messages.slice(-4).map((m,i)=><p key={i} className={m.role==="user"?styles.userThought:styles.presenceThought}><small>{m.role==="user"?"YOU":"THE PRESENCE"}</small>{showTranscript?m.content:"A thought carried into the reality."}</p>)}{thinking&&<p className={styles.presenceThought}><small>THE PRESENCE</small><span className={styles.thinking}>Perceiving <i/><i/><i/></span></p>}</div></div>}
    {notice&&<div className={styles.notice}>{notice}<button onClick={()=>setNotice("")}>×</button></div>}
    {interim&&<div className={styles.interim}><i/> {interim}</div>}
    <div className={styles.thoughtDock}>
      {listening&&<div className={styles.listening}><span/><span/><span/><span/><span/> LISTENING TO YOU</div>}
      <div className={styles.thoughtField}><span className={styles.fieldGlyph}>✳</span><textarea ref={inputRef} value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void sendMessage(draft)}}} placeholder={listening?"Your voice is becoming a thought…":"What is on your mind?"} rows={1} aria-label="Bring a thought into ELDRAVEN"/><button className={styles.mic} onClick={startListening} aria-label={listening?"Stop listening":"Speak"}>{listening?<MicOff size={18}/>:<Mic size={18}/>}</button><button className={styles.send} disabled={!draft.trim()||thinking} onClick={()=>void sendMessage(draft)} aria-label="Send thought"><ArrowUpRight size={19}/></button></div>
      <div className={styles.dockFoot}><span>YOUR WORDS SHAPE WHAT HAPPENS NEXT</span><span>{thinking?"THE REALITY IS RESPONDING":speaking?"A VOICE IN THE REALITY":voiceEnabled?"VOICE ENABLED":"SILENT MODE"}</span></div>
    </div>
    <div className={styles.bottomCoordinates}><span>NOCTHARIS</span><span>NOT A PLACE TO VISIT. A REALITY TO ENTER.</span><span>∞</span></div>
  </main>;
}
