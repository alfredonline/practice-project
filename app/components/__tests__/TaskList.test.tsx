/// <reference types="@testing-library/jest-dom" />
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import TaskList from '../TaskList';
import { Task } from '../../types';

const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('TaskList', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders fetched tasks', async () => {
    const mockTasks: Task[] = [
      { id: 1, title: 'Test Task 1', completed: false, userId: 1 },
      { id: 2, title: 'Test Task 2', completed: true, userId: 1 },
    ];

    render(<TaskList initialTasks={mockTasks} />);

    await waitFor(() => {
      expect(screen.getByText('Test Task 1')).toBeInTheDocument();
      expect(screen.getByText('Test Task 2')).toBeInTheDocument();
    });
  });

  it('toggles completed updates UI state', async () => {
    const mockTasks: Task[] = [
      { id: 1, title: 'Test Task', completed: false, userId: 1 },
    ];

    render(<TaskList initialTasks={mockTasks} />);

    await waitFor(() => {
      expect(screen.getByText('Test Task')).toBeInTheDocument();
    });

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();

    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(checkbox).toBeChecked();
      expect(screen.getByText('Test Task')).toHaveClass('line-through');
    });
  });

  it('localStorage restore works', async () => {
    const savedTasks: Task[] = [
      { id: 100, title: 'Saved Task 1', completed: true },
      { id: 200, title: 'Saved Task 2', completed: false },
    ];

    localStorage.setItem('task-list-tasks', JSON.stringify(savedTasks));

    render(<TaskList initialTasks={[]} />);

    await waitFor(() => {
      expect(screen.getByText('Saved Task 1')).toBeInTheDocument();
      expect(screen.getByText('Saved Task 2')).toBeInTheDocument();
    });
  });
});

