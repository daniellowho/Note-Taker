import React, { useState } from "react";
import { CheckSquare, Square, Plus, Trash2, Calendar, ClipboardList } from "lucide-react";
import { Task } from "../types";
import { INITIAL_TASKS } from "../data";

interface TasksViewProps {
  onAddToast: (text: string, type: "success" | "info" | "error") => void;
}

export default function TasksView({ onAddToast }: TasksViewProps) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [newTitle, setNewTitle] = useState("");

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const nextState = !t.completed;
          onAddToast(
            nextState ? "Task completed!" : "Task marked active",
            nextState ? "success" : "info"
          );
          return { ...t, completed: nextState };
        }
        return t;
      })
    );
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTitle.trim(),
      completed: false,
      priority: "medium",
      dueDate: "Today",
    };

    setTasks((prev) => [newTask, ...prev]);
    setNewTitle("");
    onAddToast("Task added successfully", "success");
  };

  const handleDeleteTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTasks((prev) => prev.filter((t) => t.id !== id));
    onAddToast("Task deleted", "info");
  };

  return (
    <div className="w-full max-w-[800px] mx-auto px-6 pb-24 pt-4 font-sans animate-fade-in">
      <div className="flex items-center gap-3 mb-8 border-b border-outline-variant/15 pb-4">
        <div className="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center text-on-primary-container shadow-sm">
          <CheckSquare size={20} />
        </div>
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-on-surface">Weekly Priorities</h2>
          <p className="text-xs text-secondary font-medium">Keep tracking your focus tasks</p>
        </div>
      </div>

      {/* Task input form */}
      <form onSubmit={handleAddTask} className="flex gap-2 mb-8" id="tasks-add-form">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 text-sm text-on-surface placeholder:text-outline-variant select-text focus:ring-1 focus:ring-primary focus:outline-none"
        />
        <button
          type="submit"
          className="bg-primary hover:bg-primary/95 text-on-primary px-5 py-3 rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
          title="Add priority task"
        >
          <Plus size={18} strokeWidth={2.5} />
        </button>
      </form>

      {/* Tasks checklist nodes container */}
      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/30 p-6 soft-shadow space-y-4">
        {tasks.length === 0 ? (
          <div className="text-center py-8">
            <ClipboardList size={36} className="text-outline-variant mx-auto mb-2" />
            <p className="text-sm text-secondary font-medium">Clear of checklist milestones!</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              onClick={() => handleToggleTask(task.id)}
              className="flex items-center justify-between p-4 bg-background/40 hover:bg-surface-container-low border border-outline-variant/15 rounded-2xl transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <button className="text-primary hover:scale-110 active:scale-90 transition-transform">
                  {task.completed ? (
                    <CheckSquare size={20} className="text-primary" />
                  ) : (
                    <Square size={20} className="text-outline" />
                  )}
                </button>
                <span
                  className={`text-sm font-sans transition-all leading-tight ${
                    task.completed ? "line-through text-secondary opacity-60" : "text-on-surface font-medium"
                  }`}
                >
                  {task.title}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {task.dueDate && (
                  <span className="text-[10px] bg-secondary-container/50 text-secondary px-2.5 py-1 rounded-full font-bold">
                    {task.dueDate}
                  </span>
                )}
                <button
                  onClick={(e) => handleDeleteTask(task.id, e)}
                  className="p-1.5 rounded-lg text-outline-variant hover:text-error hover:bg-error-container/30 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Remove task"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
