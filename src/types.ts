export type Priority = 'high' | 'medium' | 'low';
export type Category = 'work' | 'personal' | 'school' | 'health' | 'other';
export type TaskStatus = 'all' | 'active' | 'completed';

export interface Todo {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  priority: Priority;
  category: Category;
  completed: boolean;
  createdAt: number;
}

export interface FilterState {
  status: TaskStatus;
  category: Category | 'all';
  priority: Priority | 'all';
  searchQuery: string;
}
