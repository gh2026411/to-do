import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Todo, FilterState, Priority, Category } from './types';

interface TodoState {
  todos: Todo[];
  filter: FilterState;
  
  // Actions
  addTodo: (todo: Omit<Todo, 'id' | 'createdAt'>) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  editTodo: (id: string, updates: Partial<Todo>) => void;
  setFilter: (filter: Partial<FilterState>) => void;
  resetFilters: () => void;
  
  // Computed
  filteredTodos: () => Todo[];
  stats: () => { total: number; completed: number; active: number };
}

const initialFilter: FilterState = {
  status: 'all',
  category: 'all',
  priority: 'all',
  searchQuery: '',
};

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      todos: [],
      filter: initialFilter,

      addTodo: (todo) => {
        const newTodo: Todo = {
          ...todo,
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: Date.now(),
        };
        set((state) => ({ todos: [newTodo, ...state.todos] }));
      },

      toggleTodo: (id) => {
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        }));
      },

      deleteTodo: (id) => {
        set((state) => ({
          todos: state.todos.filter((t) => t.id !== id),
        }));
      },

      editTodo: (id, updates) => {
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        }));
      },

      setFilter: (filter) => {
        set((state) => ({
          filter: { ...state.filter, ...filter },
        }));
      },

      resetFilters: () => {
        set({ filter: initialFilter });
      },

      filteredTodos: () => {
        const { todos, filter } = get();
        return todos.filter((todo) => {
          // Status filter
          if (filter.status === 'active' && todo.completed) return false;
          if (filter.status === 'completed' && !todo.completed) return false;

          // Category filter
          if (filter.category !== 'all' && todo.category !== filter.category)
            return false;

          // Priority filter
          if (filter.priority !== 'all' && todo.priority !== filter.priority)
            return false;

          // Search filter
          if (filter.searchQuery) {
            const query = filter.searchQuery.toLowerCase();
            const matchesTitle = todo.title.toLowerCase().includes(query);
            const matchesDesc = todo.description
              ?.toLowerCase()
              .includes(query);
            if (!matchesTitle && !matchesDesc) return false;
          }

          return true;
        });
      },

      stats: () => {
        const { todos } = get();
        const completed = todos.filter((t) => t.completed).length;
        return {
          total: todos.length,
          completed,
          active: todos.length - completed,
        };
      },
    }),
    {
      name: 'todo-storage',
      partialize: (state) => ({ todos: state.todos }),
    }
  )
);
