import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, Info, Lightbulb, TrendingUp, Calendar, AlertCircle, Paperclip, Brain, Timer, CloudLightning, Activity, Clock } from "lucide-react";
import { HIGHLIGHTS_DATA, UPCOMING_PRIORITIES, PROFILE_USER_2, PROFILE_USER_3, PROFILE_USER_4, PROFILE_USER_5 } from "../data";
import { Note } from "../types";

interface AISummaryViewProps {
  notes: Note[];
  onAddToast: (text: string, type: "success" | "info" | "error") => void;
}

export default function AISummaryView({ notes, onAddToast }: AISummaryViewProps) {
  const [period, setPeriod] = useState<"day" | "week" | "month">("day");
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(33); // 1:24 / 4:12 is roughly 33%
  const [currentTime, setCurrentTime] = useState(84); // 1:24 in seconds
  const totalSeconds = 252; // 4:12 in seconds
  
  const timerRef = useRef<any>(null);
  const synthRef = useRef<any>(null);

  // Sync / Audio Progress loop when playing
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalSeconds) {
            setIsPlaying(false);
            clearInterval(timerRef.current);
            return 0;
          }
          const nextVal = prev + 1;
          setAudioProgress(Math.floor((nextVal / totalSeconds) * 100));
          return nextVal;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  // Audio morning digest narrator trigger using native WebSpeechSynthesis!
  const handlePlayVoiceSummary = async () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    onAddToast("Generating Morning Pulse Narrative...", "info");
    setIsPlaying(true);

    try {
      // API call to fetch a custom soothing text summary of our notes
      const response = await fetch("/api/ai/voice-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const data = await response.json();
      const narrativeScript = data.script;
      
      // Speak the narrative aloud using the browser's speechSynthesis Engine!
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel(); // Stop current speech
        const utterance = new SpeechSynthesisUtterance(narrativeScript);
        
        // Find a calm, standard English narrator voice if available
        const voices = window.speechSynthesis.getVoices();
        const calmVoice = voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
        );
        if (calmVoice) {
          utterance.voice = calmVoice;
        }

        utterance.rate = 1.0; // Serene pacing
        utterance.pitch = 1.0;

        utterance.onend = () => {
          setIsPlaying(false);
        };
        utterance.onerror = () => {
          setIsPlaying(false);
        };

        window.speechSynthesis.speak(utterance);
        onAddToast("Morning Voice Digest playing...", "success");
      }
    } catch (e) {
      console.error(e);
      // Fallback local SpeechSynthesis speech
      if (window.speechSynthesis) {
        const fall = `Welcome to your personal morning digest, Felix. Today, your strategic plans for Q4 Growth are in drafting phase, with Project Aurora showing active client feedback. Your cognitive load remains balanced and highly optimal for deep focus. Let's make today highly focused and productive.`;
        const utterance = new SpeechSynthesisUtterance(fall);
        utterance.onend = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  const getFormattedTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 pb-24 pt-4 font-sans animate-fade-in">
      
      {/* Time Segmented Toggle */}
      <section className="flex justify-center mb-10">
        <div className="bg-surface-container flex p-1 rounded-full border border-outline-variant/30 shadow-sm">
          {(["day", "week", "month"] as const).map((p) => {
            const isActive = period === p;
            return (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-8 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "bg-primary-container text-on-primary-container shadow-sm scale-105"
                    : "text-secondary hover:bg-secondary-container/50"
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>
      </section>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Left column (Daily Pulse - Audio summary tracker) */}
        <section className="md:col-span-12 lg:col-span-5 flex flex-col h-full">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl md:text-2xl font-bold text-on-surface">Daily Pulse</h2>
            <button className="text-secondary opacity-60 cursor-help" title="About Daily Pulse Digests">
              <Info size={19} />
            </button>
          </div>

          <div className="relative overflow-hidden p-8 rounded-[32px] bg-primary/5 border border-outline-variant/20 flex flex-col justify-between min-h-[320px] soft-shadow group">
            <div>
              <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-2 font-mono">
                AI Voice Summary
              </p>
              <h3 className="text-2xl md:text-3xl font-bold text-on-surface mb-2 tracking-tight">
                Your Morning Digest
              </h3>
              <p className="text-xs text-on-surface-variant font-medium leading-relaxed">
                4 min 12 sec • Generated at 8:00 AM
              </p>
            </div>

            <div className="relative z-10 mt-12 bg-white/40 backdrop-blur-md border border-outline-variant/10 rounded-2xl p-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={handlePlayVoiceSummary}
                  className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-transform duration-200 cursor-pointer"
                  title={isPlaying ? "Pause Digest" : "Play Digest"}
                  id="pulse-play-btn"
                >
                  {isPlaying ? (
                    <Pause size={24} className="text-white fill-white" />
                  ) : (
                    <Play size={24} className="text-white fill-white ml-1" />
                  )}
                </button>

                <div className="flex-1">
                  {/* Slider Progress bar */}
                  <div className="h-1.5 w-full bg-outline-variant/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${audioProgress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between mt-2 font-mono text-[10px] text-secondary font-semibold">
                    <span>{getFormattedTime(currentTime)}</span>
                    <span>4:12</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right column: Highlights and Upcoming Priorities */}
        <section className="md:col-span-12 lg:col-span-7 space-y-6">
          
          {/* Key Highlights */}
          <div className="bg-surface-container-lowest rounded-[32px] border border-outline-variant/30 p-8 soft-shadow">
            <div className="flex items-center justify-between mb-6 border-b border-outline-variant/10 pb-4">
              <div className="flex items-center gap-2">
                <Lightbulb size={20} className="text-primary" />
                <h2 className="text-lg md:text-xl font-bold text-on-surface">Key Highlights</h2>
              </div>
              <button className="text-secondary opacity-60 cursor-help" title="Context-aware takeaways">
                <Info size={18} />
              </button>
            </div>

            <div className="space-y-6">
              
              {/* Highlight Item 1 */}
              <div className="flex gap-4 p-4 rounded-3xl hover:bg-surface-container-low transition-colors duration-200 group">
                <div className="w-12 h-12 shrink-0 rounded-full bg-[#eff4ff] flex items-center justify-center shadow-inner text-primary">
                  <Lightbulb size={20} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-on-surface mb-1">Project Nova Launch</h4>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    The AI identified 3 critical tasks remaining for Friday's deployment. Most notes focus on API optimization.
                  </p>
                </div>
              </div>

              <div className="h-[1px] bg-outline-variant/20 mx-4"></div>

              {/* Highlight Item 2 */}
              <div className="flex gap-4 p-4 rounded-3xl hover:bg-surface-container-low transition-colors duration-200 group">
                <div className="w-12 h-12 shrink-0 rounded-full bg-[#eff4ff] flex items-center justify-center shadow-inner text-primary">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-on-surface mb-1">Productivity Peak</h4>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    Your peak focus time yesterday was between 10 AM and 1 PM. 4 major documents were synthesized.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Upcoming Event Priorities */}
          <div className="bg-surface-container-lowest rounded-[32px] border border-outline-variant/30 p-8 soft-shadow animate-fade-in">
            <div className="flex items-center justify-between mb-6 border-b border-outline-variant/10 pb-4">
              <div className="flex items-center gap-2">
                <Calendar size={19} className="text-primary" />
                <h2 className="text-lg md:text-xl font-bold text-on-surface">Upcoming Priority</h2>
              </div>
              <button className="text-secondary opacity-60 cursor-help" title="Priority Meetings">
                <Info size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Event Card 1 */}
              <div className="p-6 rounded-2xl border border-outline-variant/20 bg-background/50 hover:shadow-md transition-all duration-300 group">
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-semibold text-[10px] uppercase">
                    In 2 Hours
                  </span>
                  <span className="text-secondary hover:text-primary text-xs cursor-pointer font-bold">● ● ●</span>
                </div>
                <h4 className="text-base font-bold text-on-surface">Stakeholder Sync</h4>
                <p className="text-xs text-on-surface-variant mt-1">Room 402 or Zoom Link</p>
                
                <div className="mt-4 flex -space-x-2">
                  <img
                    alt="participant 1"
                    className="w-8 h-8 rounded-full border border-background object-cover"
                    src={PROFILE_USER_2}
                  />
                  <img
                    alt="participant 2"
                    className="w-8 h-8 rounded-full border border-background object-cover"
                    src={PROFILE_USER_3}
                  />
                  <div className="w-8 h-8 rounded-full border border-background bg-secondary-container flex items-center justify-center text-[10px] font-bold text-secondary">
                    +3
                  </div>
                </div>
              </div>

              {/* Event Card 2 */}
              <div className="p-6 rounded-2xl border border-outline-variant/20 bg-background/50 hover:shadow-md transition-all duration-300 group">
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-semibold text-[10px] uppercase">
                    Tomorrow
                  </span>
                  <span className="text-secondary hover:text-primary text-xs cursor-pointer font-bold">● ● ●</span>
                </div>
                <h4 className="text-base font-bold text-on-surface">Design Review</h4>
                <p className="text-xs text-on-surface-variant mt-1">Main Design Board</p>
                
                <div className="mt-5 flex items-center gap-1.5 text-primary text-xs font-semibold">
                  <Paperclip size={14} />
                  <span>3 AI Summaries attached</span>
                </div>
              </div>

            </div>
          </div>

        </section>

      </div>

      {/* Floating Atmosphere Detail Widget Stats */}
      <section className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Cognitive load */}
        <div className="p-6 rounded-[32px] border border-outline-variant/30 bg-white/40 backdrop-blur-md flex flex-col items-center text-center soft-shadow">
          <Brain size={30} className="text-primary mb-3" />
          <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
            Cognitive Load
          </h4>
          <p className="text-xl md:text-2xl font-bold text-primary">Low</p>
          <p className="text-xs text-secondary mt-1.5 leading-relaxed">
            Optimal for creative deep work sessions.
          </p>
        </div>

        {/* Saved today */}
        <div className="p-6 rounded-[32px] border border-outline-variant/30 bg-white/40 backdrop-blur-md flex flex-col items-center text-center soft-shadow">
          <Timer size={30} className="text-primary mb-3" />
          <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
            Saved Today
          </h4>
          <p className="text-xl md:text-2xl font-bold text-primary">42 min</p>
          <p className="text-xs text-secondary mt-1.5 leading-relaxed">
            Automated tagging and summary efficiency.
          </p>
        </div>

        {/* Sync status */}
        <div className="p-6 rounded-[32px] border border-outline-variant/30 bg-white/40 backdrop-blur-md flex flex-col items-center text-center soft-shadow">
          <Clock size={30} className="text-primary mb-3" />
          <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
            Synced
          </h4>
          <p className="text-xl md:text-2xl font-bold text-primary font-mono tracking-tight">Real-time</p>
          <p className="text-xs text-secondary mt-1.5 leading-relaxed">
            All notes processed by Nova AI Engine.
          </p>
        </div>

      </section>

    </div>
  );
}
