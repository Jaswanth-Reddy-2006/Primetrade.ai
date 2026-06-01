import React, { useState, useEffect } from 'react';
import type { Task, TaskStatus, Priority } from '../types';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; description: string; status: TaskStatus; priority: Priority; dueDate: string | null; assignedUserId?: string }) => Promise<void>;
  task?: Task | null;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  task,
}) => {
  const { user: currentUser } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('PENDING');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [users, setUsers] = useState<Array<{ id: string; email: string; role: string }>>([]);
  const [errors, setErrors] = useState<{ title?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAdmin = currentUser?.role === 'ADMIN';

  // Fetch users if admin
  useEffect(() => {
    const fetchUsers = async () => {
      if (!isOpen || !isAdmin) return;
      try {
        const response = await api.get('/auth/users');
        setUsers(response.data.data);
      } catch (err) {
        console.error('Failed to retrieve user operators list:', err);
      }
    };
    fetchUsers();
  }, [isOpen, isAdmin]);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setStatus(task.status);
      setPriority(task.priority || 'MEDIUM');
      setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
      setAssignedUserId(task.userId || '');
    } else {
      setTitle('');
      setDescription('');
      setStatus('PENDING');
      setPriority('MEDIUM');
      setDueDate('');
      setAssignedUserId(currentUser?.id || '');
    }
    setErrors({});
  }, [task, isOpen, currentUser]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: { title?: string } = {};
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters long';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ 
        title, 
        description, 
        status, 
        priority, 
        dueDate: dueDate || null,
        assignedUserId: isAdmin ? assignedUserId : undefined
      });
      onClose();
    } catch (err) {
      console.error('Task submission error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-surface border border-steel p-6 relative rounded-2xl shadow-smoothLg">
        {/* Clean Indicator bar */}
        <div className="text-[10px] font-mono text-[#4B0082] uppercase tracking-widest mb-2 font-bold">
          {task ? 'EDIT_ENTITY_RECORD //' : 'CREATE_ENTITY_RECORD //'}
        </div>

        <h3 className="text-xl font-bold text-[#4B0082] uppercase tracking-tight mb-4">
          {task ? 'MODIFY TASK' : 'ADD TASK'}
        </h3>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
              Task Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Review user authentication routes"
              className={`w-full bg-canvas border ${
                errors.title ? 'border-crimsonError' : 'border-steel'
              } text-slate-800 font-semibold px-3 py-2 text-sm outline-none focus:border-cobalt placeholder-slate-400 rounded-xl transition-all duration-300`}
            />
            {errors.title && (
              <p className="text-[11px] text-crimsonError font-mono mt-1 font-bold">{errors.title}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Audit user registration and login APIs with JWT token validation and password hashing."
              className="w-full bg-canvas border border-steel text-slate-800 font-semibold px-3 py-2 text-sm outline-none focus:border-cobalt placeholder-slate-400 resize-none rounded-xl transition-all duration-300"
            />
          </div>

          {isAdmin && (
            <div>
              <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                Assignee (User Email)
              </label>
              <select
                value={assignedUserId}
                onChange={(e) => setAssignedUserId(e.target.value)}
                className="w-full bg-canvas border border-steel text-slate-800 font-semibold px-3 py-2 text-sm outline-none focus:border-cobalt font-mono uppercase rounded-xl transition-all duration-300 cursor-pointer"
              >
                {users.length === 0 ? (
                  <option value={currentUser?.id}>{currentUser?.email} (ADMIN)</option>
                ) : (
                  users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.email} ({u.role})
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
              Status Flag
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full bg-canvas border border-steel text-slate-800 font-semibold px-3 py-2 text-sm outline-none focus:border-cobalt font-mono uppercase rounded-xl transition-all duration-300 cursor-pointer"
            >
              <option value="PENDING">PENDING</option>
              <option value="IN_PROGRESS">IN PROGRESS</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full bg-canvas border border-steel text-slate-800 font-semibold px-3 py-2 text-sm outline-none focus:border-cobalt font-mono uppercase rounded-xl transition-all duration-300 cursor-pointer"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-canvas border border-steel text-slate-800 font-semibold px-3 py-2 text-sm outline-none focus:border-cobalt font-mono rounded-xl transition-all duration-300 cursor-pointer"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-steel mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 border border-steel text-slate-700 hover:text-cobalt text-xs font-mono font-bold uppercase tracking-wider hover:bg-canvas disabled:opacity-50 rounded-xl transition-all duration-300 cursor-pointer"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-[#4B0082] text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-opacity-90 disabled:opacity-50 shadow-smooth hover:-translate-y-0.5 active:translate-y-0 rounded-xl transition-all duration-300 cursor-pointer"
            >
              {isSubmitting ? 'SAVING...' : task ? 'UPDATE_RECORD' : 'CREATE_RECORD'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
