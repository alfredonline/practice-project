import TaskList from './components/TaskList';
import { Task } from './types';

async function fetchTasks(): Promise<{ tasks: Task[]; error: string | null }> {
  try {
    const res = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=15');
    
    if (!res.ok) {
      throw new Error('Failed to fetch tasks');
    }
    
    const tasks = await res.json();
    return { tasks, error: null };
  } catch (error) {
    return { 
      tasks: [], 
      error: error instanceof Error ? error.message : 'Failed to fetch tasks' 
    };
  }
}

export default async function Home() {
  const { tasks: initialTasks, error } = await fetchTasks();

  return (
    <div className="min-h-screen bg-gray-50">
      <TaskList initialTasks={initialTasks} initialError={error} />
    </div>
  );
}
