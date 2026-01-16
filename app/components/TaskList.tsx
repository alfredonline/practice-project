'use client';

import { useState, useEffect } from 'react';
import { Task, Filter } from '../types';

const STORAGE_KEY = 'task-list-tasks';

interface TaskListProps {
  initialTasks: Task[];
  initialError?: string | null;
}

export default function TaskList({ initialTasks, initialError }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (savedTasks) {
      try {
        const parsed = JSON.parse(savedTasks);
        setTasks(parsed);
        setIsLoading(false);
        return;
      } catch (e) {
        console.error('Failed to parse saved tasks', e);
      }
    }

    setTasks(initialTasks);
    setIsLoading(false);
  }, [initialTasks]);

  useEffect(() => {
    if (tasks.length > 0 || localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }
  }, [tasks]);

  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const addTask = () => {
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: Date.now(),
      title: newTaskTitle.trim(),
      completed: false,
    };

    setTasks((prev) => [newTask, ...prev]);
    setNewTaskTitle('');
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'completed') return task.completed;
    if (filter === 'incomplete') return !task.completed;
    return true;
  });

  if (initialError && tasks.length === 0) {
    // Log the actual error for debugging purposes (probably could render this in the UI in dev environment but better to just have a friendly message for users )
    if (initialError) {
      console.error('Task fetch error:', initialError);
    }

    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="mx-auto max-w-2xl px-4">
          <div className="rounded-lg bg-red-50 p-4 text-red-800">
            <p className="font-semibold">Unable to Load Tasks</p>
            <p className="mt-2">We couldn't load your tasks. Please check your connection and try refreshing the page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Task List</h1>
      <div className="mb-6 flex gap-2">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
          placeholder="Add a new task..."
          className="flex-1 rounded border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={addTask}
          className="rounded bg-green-600 px-6 py-2 font-medium text-white transition-colors hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          Add Task
        </button>
      </div>
      <div className="mb-4 flex gap-2">
        {(['all', 'completed', 'incomplete'] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded px-4 py-2 font-medium transition-colors ${filter === f
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {isLoading ? (
          <div className="rounded border border-gray-200 bg-gray-50 p-4 text-center text-gray-600">
            Loading tasks...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded border border-gray-200 bg-gray-50 p-4 text-center text-gray-600">
            No tasks found
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-3 rounded border border-gray-200 bg-white p-4 shadow-sm"
            >
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task.id)}
                className="h-5 w-5 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
              />
              <span
                className={`flex-1 ${task.completed
                    ? 'text-gray-500 line-through'
                    : 'text-gray-900'
                  }`}
              >
                {task.title}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

