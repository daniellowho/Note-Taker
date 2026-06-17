import React from "react";
import { FileText, Mic, CheckSquare, Calendar, Sparkles, Settings } from "lucide-react";

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSettings?: () => void;
}

export default function Navigation({
  activeTab,
  setActiveTab,
  onOpenSettings,
}: NavigationProps) {
  const tabs = [
    { id: "notes", label: "Notes", icon: FileText },
    { id: "voice", label: "AI Rec", icon: Mic },
    { id: "ai", label: "AI Pulse", icon: Sparkles },
    { id: "tasks", label: "Tasks", icon: CheckSquare },
    { id: "calendar", label: "Calendar", icon: Calendar },
  ];

  return (
    <>
      {/* Bottom Bar: Mobile & Tablet View */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center pb-5 pt-3 px-2 bg-surface-container-lowest border-t border-outline-variant/40 shadow-[0_-4px_30px_rgba(0,0,0,0.03)] md:hidden">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-300 ${
                isActive
                  ? "bg-primary-container text-on-primary-container scale-105"
                  : "text-secondary hover:bg-surface-container-low"
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-semibold mt-1 font-sans">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Sidebar (Left Rail) - Desktop View */}
      <aside className="fixed left-0 top-0 h-full w-20 hidden md:flex flex-col items-center py-8 border-r border-outline-variant/20 bg-surface-container-low z-40">
        <div className="mb-12 cursor-pointer group hover:scale-105 active:scale-95 transition-transform" onClick={() => setActiveTab("notes")}>
          <div className="w-11 h-11 bg-primary text-on-primary rounded-xl flex items-center justify-center shadow-md">
            <Sparkles size={22} className="text-on-primary font-bold" />
          </div>
        </div>

        <div className="flex flex-col gap-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-12 h-12 flex flex-col items-center justify-center rounded-2xl cursor-pointer transition-all ${
                  isActive
                    ? "bg-primary-container text-on-primary-container shadow-sm scale-105"
                    : "text-secondary hover:bg-secondary-container/40"
                }`}
                title={tab.label}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[8px] font-sans font-medium mt-1 truncate max-w-full">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {onOpenSettings && (
          <div className="mt-auto">
            <button
              onClick={onOpenSettings}
              className="w-12 h-12 flex items-center justify-center rounded-2xl text-secondary hover:bg-secondary-container/40 cursor-pointer transition-colors"
              title="Settings"
            >
              <Settings size={20} />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
