export interface Note {
  id: string;
  title: string;
  content: string;
  category: 'Strategy' | 'Draft' | 'Urgent' | 'Idea' | 'General';
  date: string;
  pinned: boolean;
  collaborators: string[];
  aiSummary?: string;
  tags: string[];
  audioUrl?: string;
  duration?: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
}

export interface HighlightItem {
  id: string;
  title: string;
  description: string;
  icon: 'lightbulb' | 'trending_up' | 'auto_awesome' | 'alarm';
}

export interface UpcomingPriority {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  isUrgent?: boolean;
  avatarUrls?: string[];
  attachmentsCount?: number;
}
