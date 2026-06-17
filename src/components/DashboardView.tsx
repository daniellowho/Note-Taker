import React, { useState, useMemo } from "react";
import { Flame, Info, Pin, Clock, AlertCircle, Lightbulb, Plus, ChevronRight, Edit2 } from "lucide-react";
import { Note } from "../types";
import { ILLUSTRATION_WORKSPACE } from "../data";

interface DashboardViewProps {
  notes: Note[];
  searchQuery: string;
  onSelectNote: (note: Note) => void;
  onCreateNote: () => void;
}

export default function DashboardView({
  notes,
  searchQuery,
  onSelectNote,
  onCreateNote,
}: DashboardViewProps) {
  const [filterPeriod, setFilterPeriod] = useState<"day" | "week" | "month">("day");

  // Streak Tracker details
  const streakCount = 12;
  const streakDays = [
    { label: "M", completed: true },
    { label: "T", completed: true },
    { label: "W", completed: true },
    { label: "T", completed: true },
    { label: "F", completed: false },
  ];

  // Filtering recent notes based on query and period optionally
  const filteredNotes = useMemo(() => {
    let list = notes;

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.category.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Optional subtle sorting/filtering based on filterPeriod to demonstrate fidelity
    if (filterPeriod === "day") {
      // Show Strategy notes and Urgent first
      return list;
    } else if (filterPeriod === "week") {
      // Pinned first, then Strategy
      return [...list].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    } else {
      // Sort by title length as simulated activity sorting
      return [...list].sort((a, b) => b.content.length - a.content.length);
    }
  }, [notes, searchQuery, filterPeriod]);

  // Layout assignment helpers
  const getCategoryTheme = (category: string) => {
    switch (category) {
      case "Strategy":
        return "bg-primary-container/20 text-on-primary-container border border-primary-container/30";
      case "Draft":
        return "bg-secondary-container/50 text-secondary border border-outline-variant/30";
      case "Urgent":
        return "bg-error-container text-on-error-container border border-error-container/40";
      case "Idea":
        return "bg-primary-container/30 text-primary border border-primary-container/30";
      default:
        return "bg-[#F5F3F0] text-secondary border border-outline-variant/20";
    }
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 pb-24 pt-4 font-sans animate-fade-in">
      
      {/* Daily Streak Section */}
      <section className="mt-4 mb-10">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-on-surface">Daily Streak</h2>
          <button className="text-on-surface-variant/70 hover:text-primary transition-colors cursor-help" title="Streak guidelines">
            <Info size={18} />
          </button>
        </div>
        
        <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-6 soft-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-primary">
              <Flame size={20} className="fill-current animate-pulse text-primary" />
              <span className="font-semibold text-sm md:text-base">{streakCount} Day Streak</span>
            </div>
            <span className="text-xs text-secondary font-medium">Next goal: 15 days</span>
          </div>

          {/* Progress Track */}
          <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
              style={{ width: "80%" }}
            ></div>
          </div>

          <div className="mt-4 flex justify-between">
            <div className="flex gap-2">
              {streakDays.map((day, idx) => (
                <div
                  key={idx}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shadow-sm transition-all duration-300 ${
                    day.completed
                      ? "bg-primary-container text-on-primary-container scale-105"
                      : "bg-surface-container text-on-surface-variant font-medium"
                  }`}
                >
                  {day.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area with Filters */}
      <section className="mb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b border-outline-variant/10 pb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl md:text-2xl font-bold text-on-surface">Recent Notes</h2>
            <button className="text-on-surface-variant/70 hover:text-primary transition-colors cursor-help" title="Filtering options">
              <Info size={18} />
            </button>
          </div>

          {/* Horizontal Filter */}
          <nav className="flex items-center gap-6 overflow-x-auto hide-scrollbar py-1">
            {(["day", "week", "month"] as const).map((period) => (
              <button
                key={period}
                onClick={() => setFilterPeriod(period)}
                className={`text-sm font-semibold capitalize whitespace-nowrap transition-all px-1 py-1 cursor-pointer ${
                  filterPeriod === period
                    ? "text-primary active-filter font-bold scale-105"
                    : "text-secondary hover:text-primary"
                }`}
              >
                {period}
              </button>
            ))}
          </nav>
        </div>

        {/* Bento-style Notes Grid */}
        {filteredNotes.length === 0 ? (
          <div className="text-center py-10 bg-white/50 rounded-3xl border border-dashed border-outline-variant/40">
            <p className="text-secondary text-base">No notes matched your query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Bento card 1: Large Featured Note */}
            {filteredNotes.map((note) => {
              if (note.id === "note-1") {
                return (
                  <div
                    key={note.id}
                    onClick={() => onSelectNote(note)}
                    className="md:col-span-8 bg-surface-container-lowest border border-outline-variant/30 rounded-[32px] p-8 soft-shadow hover:border-primary/40 focus-within:border-primary/60 transition-all cursor-pointer group flex flex-col justify-between hover:-translate-y-1 duration-300"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryTheme(note.category)}`}>
                          {note.category}
                        </span>
                        <span className="text-secondary text-xs">{note.date}</span>
                      </div>
                      <h3 className="text-xl md:text-2xl font-bold text-on-surface mb-3 group-hover:text-primary transition-colors tracking-tight">
                        {note.title}
                      </h3>
                      <p className="text-sm md:text-base text-on-surface-variant leading-relaxed mb-6 line-clamp-3">
                        {note.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-outline-variant/10 pt-4 mt-2">
                      <div className="flex -space-x-2">
                        {note.collaborators.map((c, i) => (
                          <img
                            key={i}
                            alt={`Collaborator ${i+1}`}
                            className="w-8 h-8 rounded-full border-2 border-surface-container-lowest object-cover"
                            src={c}
                          />
                        ))}
                        {note.collaborators.length > 0 && (
                          <div className="w-8 h-8 rounded-full bg-surface-container-high border-2 border-surface-container-lowest flex items-center justify-center text-[10px] font-bold text-secondary">
                            +2
                          </div>
                        )}
                      </div>
                      <button className="text-outline hover:text-primary group-hover:translate-x-1.5 transition-transform p-1.5 rounded-full hover:bg-surface-container-low">
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>
                );
              }

              // Bento card 2: Secondary Pinned Note
              if (note.id === "note-2") {
                return (
                  <div
                    key={note.id}
                    onClick={() => onSelectNote(note)}
                    className="md:col-span-4 bg-surface-container-low border border-outline-variant/20 rounded-[32px] p-8 flex flex-col justify-between hover:bg-surface-container transition-all hover:border-primary/30 cursor-pointer group hover:-translate-y-1 duration-300"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryTheme(note.category)}`}>
                          {note.category}
                        </span>
                        {note.pinned && <Pin size={16} className="text-secondary rotate-45 transform" />}
                      </div>
                      <h3 className="text-lg md:text-xl font-bold text-on-surface mb-2 group-hover:text-primary transition-colors">
                        {note.title}
                      </h3>
                      <p className="text-sm text-on-surface-variant leading-relaxed line-clamp-4">
                        {note.content}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-2 text-secondary border-t border-outline-variant/10 pt-4">
                      <Clock size={14} />
                      <span className="text-xs font-medium">{note.date}</span>
                    </div>
                  </div>
                );
              }

              // Bento Cards 3 & 4: Small notes (Col 4 etc)
              return (
                <div
                  key={note.id}
                  onClick={() => onSelectNote(note)}
                  className="md:col-span-4 bg-surface-container-lowest border border-outline-variant/30 rounded-[32px] p-6 soft-shadow hover:border-primary/30 transition-all cursor-pointer group hover:-translate-y-1 duration-300"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <span className={`w-3 h-3 rounded-full ${note.category === "Urgent" ? "bg-error" : "bg-primary-container"}`}></span>
                    <span className="text-xs text-secondary font-medium">{note.category}</span>
                  </div>
                  <h4 className="font-bold text-base md:text-lg text-on-surface mb-2 group-hover:text-primary transition-colors">
                    {note.title}
                  </h4>
                  <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed line-clamp-2">
                    {note.content}
                  </p>
                </div>
              );
            })}

            {/* Bento card 5: Action Button Note Card */}
            <div
              onClick={onCreateNote}
              className="md:col-span-4 bg-primary text-on-primary rounded-[32px] p-8 flex flex-col items-center justify-center text-center hover:bg-primary/95 transition-all shadow-md cursor-pointer hover:-translate-y-1 active:scale-[0.98] group duration-300"
              id="dash-create-card"
            >
              <div className="w-14 h-14 bg-primary-container text-on-primary-container rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
                <Plus size={30} strokeWidth={2.5} />
              </div>
              <h4 className="font-bold text-lg md:text-xl text-white mb-1">Create Note</h4>
              <p className="text-xs opacity-80 leading-snug">Capture your brilliance</p>
            </div>

          </div>
        )}
      </section>

      {/* Decorative Empty State / Accomplishment illustration matching image */}
      <section className="mt-12 flex flex-col items-center text-center py-6 bg-white/20 border border-outline-variant/10 rounded-[32px] p-8 max-w-2xl mx-auto soft-shadow">
        <div className="relative w-48 h-48 mb-4">
          <div className="absolute inset-0 bg-primary/5 rounded-full blur-2xl"></div>
          <img
            className="relative z-10 w-full h-full object-contain opacity-95 hover:scale-105 duration-500"
            alt="Workspace graphics"
            src={ILLUSTRATION_WORKSPACE}
          />
        </div>
        <h3 className="text-lg md:text-xl font-bold text-on-surface">You're doing great, Felix</h3>
        <p className="text-sm text-on-surface-variant/80 max-w-sm mt-2 leading-relaxed">
          12 notes created this week. You're in the top 5% of productive users today.
        </p>
      </section>

      {/* Floating Action Button for mobile users */}
      <button
        onClick={onCreateNote}
        className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-on-primary rounded-2xl shadow-xl flex items-center justify-center active:scale-95 hover:scale-105 transition-all md:hidden z-40 cursor-pointer"
        title="Create Note"
        id="dash-fab"
      >
        <Edit2 size={24} />
      </button>
    </div>
  );
}
