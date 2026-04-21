import { useState } from 'react';
import { Plus, Search, Filter, CheckCircle2, Circle, Trash2, Edit2, X, Calendar, Tag, Flag } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useTodoStore } from './store';
import type { Todo, Priority, Category } from './types';

const priorities: { value: Priority; label: string; color: string }[] = [
  { value: 'high', label: '高', color: 'text-red-500 bg-red-50' },
  { value: 'medium', label: '中', color: 'text-yellow-500 bg-yellow-50' },
  { value: 'low', label: '低', color: 'text-green-500 bg-green-50' },
];

const categories: { value: Category; label: string; icon: string }[] = [
  { value: 'work', label: '工作', icon: '💼' },
  { value: 'personal', label: '个人', icon: '👤' },
  { value: 'school', label: '学校', icon: '�' },
  { value: 'health', label: '健康', icon: '💪' },
  { value: 'other', label: '其他', icon: '📌' },
];

function App() {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('personal');

  const { todos, filter, addTodo, toggleTodo, deleteTodo, editTodo, setFilter, resetFilters } = useTodoStore();
  
  // Get computed values from store methods
  const store = useTodoStore();
  const filteredTodos = store.filteredTodos();
  const statistics = store.stats();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingId) {
      editTodo(editingId, {
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate || null,
        priority,
        category,
      });
      setEditingId(null);
    } else {
      addTodo({
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate || null,
        priority,
        category,
        completed: false,
      });
    }

    resetForm();
    setIsAdding(false);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority('medium');
    setCategory('personal');
  };

  const handleEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setTitle(todo.title);
    setDescription(todo.description);
    setDueDate(todo.dueDate || '');
    setPriority(todo.priority);
    setCategory(todo.category);
    setIsAdding(true);
  };

  const getPriorityStyle = (p: Priority) => {
    switch (p) {
      case 'high':
        return 'border-l-red-500';
      case 'medium':
        return 'border-l-yellow-500';
      case 'low':
        return 'border-l-green-500';
      default:
        return 'border-l-gray-300';
    }
  };

  const getCategoryLabel = (c: Category) => categories.find((cat) => cat.value === c)?.label || c;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-blue-500" />
                待办事项
              </h1>
              <p className="text-gray-500 mt-1">管理你的任务，提高效率</p>
            </div>
            <button
              onClick={() => {
                setIsAdding(!isAdding);
                if (editingId) {
                  setEditingId(null);
                  resetForm();
                }
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-sm"
            >
              {isAdding ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {isAdding ? '取消' : '添加任务'}
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-1">
              <span className="font-semibold text-gray-700">{statistics.total}</span>
              <span className="text-gray-500">总计</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-green-600">{statistics.active}</span>
              <span className="text-gray-500">待办</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-blue-600">{statistics.completed}</span>
              <span className="text-gray-500">已完成</span>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索任务..."
                value={filter.searchQuery}
                onChange={(e) => setFilter({ searchQuery: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-xl border flex items-center gap-2 transition-colors ${
                showFilters ? 'bg-blue-50 border-blue-200 text-blue-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-5 h-5" />
              筛选
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">状态</label>
                <select
                  value={filter.status}
                  onChange={(e) => setFilter({ status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">全部</option>
                  <option value="active">待办</option>
                  <option value="completed">已完成</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">分类</label>
                <select
                  value={filter.category}
                  onChange={(e) => setFilter({ category: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">全部</option>
                  {categories.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.icon} {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">优先级</label>
                <select
                  value={filter.priority}
                  onChange={(e) => setFilter({ priority: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">全部</option>
                  {priorities.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {(filter.status !== 'all' || filter.category !== 'all' || filter.priority !== 'all' || filter.searchQuery) && (
            <div className="mt-3 flex items-center gap-2">
              <span className="text-sm text-gray-500">当前筛选:</span>
              {filter.status !== 'all' && (
                <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                  {filter.status === 'active' ? '待办' : '已完成'}
                </span>
              )}
              {filter.category !== 'all' && (
                <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                  {getCategoryLabel(filter.category as Category)}
                </span>
              )}
              {filter.priority !== 'all' && (
                <span className="inline-flex items-center px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-full">
                  {priorities.find((p) => p.value === filter.priority)?.label}优先级
                </span>
              )}
              {filter.searchQuery && (
                <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                  搜索: {filter.searchQuery}
                </span>
              )}
              <button
                onClick={resetFilters}
                className="text-sm text-blue-500 hover:text-blue-600 ml-auto"
              >
                重置筛选
              </button>
            </div>
          )}
        </div>

        {/* Add/Edit Form */}
        {isAdding && (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {editingId ? '编辑任务' : '添加新任务'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">任务标题 *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="输入任务标题..."
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="添加任务描述（可选）..."
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">截止日期</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">优先级</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {priorities.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.icon} {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    setEditingId(null);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={!title.trim()}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {editingId ? '保存' : '添加'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Todo List */}
        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">
                {todos.length === 0 ? '还没有任务' : '没有找到匹配的任务'}
              </h3>
              <p className="text-gray-500">
                {todos.length === 0 ? '点击上方"添加任务"开始创建你的第一个待办事项吧！' : '尝试调整筛选条件或搜索关键词'}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className={`task-item bg-white rounded-xl shadow-sm p-4 border-l-4 ${getPriorityStyle(
                  todo.priority
                )} ${todo.completed ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className="mt-1 flex-shrink-0"
                  >
                    {todo.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <Circle className="w-6 h-6 text-gray-300 hover:text-blue-500 transition-colors" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3
                          className={`font-medium text-gray-800 ${
                            todo.completed ? 'line-through text-gray-500' : ''
                          }`}
                        >
                          {todo.title}
                        </h3>
                        {todo.description && (
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{todo.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {todo.dueDate && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                                new Date(todo.dueDate) < new Date() && !todo.completed
                                  ? 'bg-red-100 text-red-600'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              <Calendar className="w-3 h-3" />
                              {format(new Date(todo.dueDate), 'MM月dd日', { locale: zhCN })}
                              <span className="ml-1">
                                {(() => {
                                  const daysLeft = differenceInDays(new Date(todo.dueDate!), new Date());
                                  if (todo.completed) return '(已完成)';
                                  if (daysLeft < 0) return '(已过期)';
                                  if (daysLeft === 0) return '(今天)';
                                  if (daysLeft === 1) return '(明天)';
                                  return `(还剩${daysLeft}天)`;
                                })()}
                              </span>
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                            <Tag className="w-3 h-3" />
                            {categories.find((c) => c.value === todo.category)?.icon}{' '}
                            {getCategoryLabel(todo.category)}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                              priorities.find((p) => p.value === todo.priority)?.color
                            }`}
                          >
                            <Flag className="w-3 h-3" />
                            {priorities.find((p) => p.value === todo.priority)?.label}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => handleEdit(todo)}
                          className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                          title="编辑"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteTodo(todo.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
