import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import type { Task, TaskStatus, Priority } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { TaskModal } from '../components/TaskModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  LogOut,
  Plus,
  Search,
  SlidersHorizontal,
  Edit2,
  Trash2,
  AlertOctagon,
  RefreshCw,
  FolderOpen,
  CheckSquare
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('CREATED_DESC');
  const [ownerFilter, setOwnerFilter] = useState<string>('ALL');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // Reset page on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, priorityFilter, ownerFilter, sortBy]);

  // Modal and profile states
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);

  const [allUsers, setAllUsers] = useState<Array<{ id: string; email: string; role: string }>>([]);

  useEffect(() => {
    const fetchAllUsers = async () => {
      if (isAdmin) {
        try {
          const response = await api.get('/auth/users');
          setAllUsers(response.data.data);
        } catch (err) {
          console.error('Failed to fetch user directory for filters:', err);
        }
      }
    };
    fetchAllUsers();
  }, [isAdmin]);

  const fetchTasks = async (showSilently = false) => {
    if (!showSilently) setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/tasks');
      setTasks(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch task records.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleBulkComplete = async () => {
    if (!isAdmin) return;
    if (!window.confirm('Are you sure you want to mark all system tasks as COMPLETED?')) return;
    
    setIsLoading(true);
    try {
      const activeTasks = tasks.filter((t) => t.status !== 'COMPLETED');
      if (activeTasks.length === 0) {
        alert('All tasks are already completed!');
        return;
      }
      
      await Promise.all(
        activeTasks.map((t) =>
          api.put(`/tasks/${t.id}`, { status: 'COMPLETED' })
        )
      );
      
      alert(`Successfully marked ${activeTasks.length} tasks as COMPLETED!`);
      fetchTasks(true);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to complete tasks in bulk.');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter tasks when search/status changes
  useEffect(() => {
    let result = [...tasks];
    if (search.trim()) {
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(search.toLowerCase()) ||
          (t.description && t.description.toLowerCase().includes(search.toLowerCase()))
      );
    }
    if (statusFilter !== 'ALL') {
      result = result.filter((t) => t.status === statusFilter);
    }
    if (priorityFilter !== 'ALL') {
      result = result.filter((t) => t.priority === priorityFilter);
    }
    if (isAdmin && ownerFilter !== 'ALL') {
      result = result.filter((t) => (t.user?.email || 'user@primetrade.ai') === ownerFilter);
    }

    // Sort logic
    result.sort((a, b) => {
      if (sortBy === 'CREATED_ASC') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === 'DUE_DATE_ASC') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (sortBy === 'PRIORITY_DESC') {
        const weight = { HIGH: 3, MEDIUM: 2, LOW: 1 };
        return weight[b.priority] - weight[a.priority];
      }
      // CREATED_DESC (default)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    setFilteredTasks(result);
  }, [tasks, search, statusFilter, priorityFilter, sortBy, ownerFilter, isAdmin]);

  const getPriorityStyles = (p: Priority) => {
    switch (p) {
      case 'HIGH':
        return 'text-red-700 bg-red-100 border-red-300 font-extrabold';
      case 'MEDIUM':
        return 'text-orange-700 bg-orange-100 border-orange-300 font-extrabold';
      case 'LOW':
        return 'text-blue-700 bg-blue-100 border-blue-300 font-extrabold';
      default:
        return 'text-slate-700 bg-slate-100 border-slate-300 font-extrabold';
    }
  };

  const handleCreateOrUpdate = async (data: { title: string; description: string; status: TaskStatus; priority: Priority; dueDate: string | null; assignedUserId?: string }) => {
    try {
      if (currentTask) {
        // Update
        await api.put(`/tasks/${currentTask.id}`, data);
      } else {
        // Create
        await api.post('/tasks', data);
      }
      fetchTasks(true);
      setIsTaskModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error executing database transaction.');
    }
  };

  const handleDelete = async () => {
    if (!currentTask) return;
    try {
      await api.delete(`/tasks/${currentTask.id}`);
      setTasks((prev) => prev.filter((t) => t.id !== currentTask.id));
      setIsConfirmOpen(false);
      setCurrentTask(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to terminate task record.');
    }
  };

  const openCreateModal = () => {
    setCurrentTask(null);
    setIsTaskModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setCurrentTask(task);
    setIsTaskModalOpen(true);
  };

  const openDeleteModal = (task: Task) => {
    setCurrentTask(task);
    setIsConfirmOpen(true);
  };

  // Stats counters
  const totalCount = tasks.length;
  const pendingCount = tasks.filter((t) => t.status === 'PENDING').length;
  const progressCount = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  // Pagination helpers
  const totalPages = Math.ceil(filteredTasks.length / recordsPerPage) || 1;
  const startIndex = (currentPage - 1) * recordsPerPage;
  const paginatedTasks = filteredTasks.slice(startIndex, startIndex + recordsPerPage);

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-slate-800 selection:bg-cobalt selection:text-white">
      {/* Upper Navigation Header */}
      <header className="border-b border-steel bg-surface h-16 shrink-0 flex items-center justify-between px-6 z-10">
        <div className="flex items-center space-x-3">
          <div className="h-6 w-6 bg-cobalt rounded-lg flex items-center justify-center text-xs font-mono font-bold tracking-tighter text-white">
            PT
          </div>
          <span className="font-mono text-xs tracking-widest text-slate-800 uppercase font-bold">
            PRIMETRADE WORKSPACE
          </span>
        </div>

        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center justify-center h-9 w-9 bg-[#4B0082] text-white rounded-full font-bold text-sm tracking-wider cursor-pointer border border-[#E6E6FA] shadow-md hover:scale-105 transition-all duration-300"
            title="Open Profile Menu"
          >
            {user?.email ? user.email.slice(0, 2).toUpperCase() : 'PT'}
          </button>

          {isProfileOpen && (
            <>
              {/* Back Drop overlay click to close profile */}
              <div 
                className="fixed inset-0 z-40 bg-transparent" 
                onClick={() => setIsProfileOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-64 bg-surface border border-steel shadow-smoothLg rounded-2xl p-4 flex flex-col space-y-3 z-50 animate-fadeIn">
                <div className="pb-2 border-b border-steel w-full">
                  <p className="text-xs font-bold text-slate-800 truncate" title={user?.email}>
                    {user?.email}
                  </p>
                  <span className={`inline-block text-[9px] font-mono font-bold px-2 py-0.5 border uppercase rounded mt-1 ${
                    isAdmin ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-cyanAccent/10 border-cyanAccent/30 text-cyanAccent'
                  }`}>
                    {user?.role}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center justify-center space-x-2 py-2 border border-steel hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all duration-300 cursor-pointer text-slate-800"
                >
                  <LogOut className="h-3.5 w-3.5 text-slate-800" />
                  <span>Log Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-7xl w-full mx-auto">
        {error && (
          <div className="bg-crimsonError/10 border border-crimsonError text-crimsonError p-4 text-xs font-mono flex items-start space-x-3 rounded-2xl shadow-smooth mb-6">
            <AlertOctagon className="h-5 w-5 shrink-0 text-crimsonError" />
            <div>
              <div className="font-bold uppercase tracking-wider">DATABASE SYNC ERROR</div>
              <div className="text-slate-500 mt-1 leading-relaxed">{error}</div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {/* Statistical Tracker Panel */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-surface border border-steel p-4 flex flex-col justify-between rounded-2xl shadow-smooth">
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">
                SYSTEM TASKS TOTAL
              </div>
              <div className="text-3xl font-bold font-mono text-[#4B0082] mt-2">
                {String(totalCount).padStart(2, '0')}
              </div>
            </div>

            <div className="bg-surface border border-steel p-4 flex flex-col justify-between rounded-2xl shadow-smooth">
              <div className="text-[10px] font-mono text-yellow-655 uppercase tracking-widest font-bold">
                STATUS PENDING
              </div>
              <div className="text-3xl font-bold font-mono text-yellow-655 mt-2">
                {String(pendingCount).padStart(2, '0')}
              </div>
            </div>

            <div className="bg-surface border border-steel p-4 flex flex-col justify-between rounded-2xl shadow-smooth">
              <div className="text-[10px] font-mono text-cyanAccent uppercase tracking-widest font-bold">
                STATUS IN PROGRESS
              </div>
              <div className="text-3xl font-bold font-mono text-cyanAccent mt-2">
                {String(progressCount).padStart(2, '0')}
              </div>
            </div>

            <div className="bg-surface border border-steel p-4 flex flex-col justify-between rounded-2xl shadow-smooth">
              <div className="text-[10px] font-mono text-emeraldSuccess uppercase tracking-widest font-bold">
                STATUS COMPLETED
              </div>
              <div className="text-3xl font-bold font-mono text-emeraldSuccess mt-2">
                {String(completedCount).padStart(2, '0')}
              </div>
            </div>
          </section>

          {/* Search, Filter & Actions Command Bar */}
          <section className="bg-surface border border-steel p-4 flex flex-col gap-4 justify-between items-stretch rounded-2xl shadow-smooth">
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search Input */}
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Search className="h-4 w-4 text-slate-700 font-bold" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Query database records..."
                  className="w-full bg-canvas border border-steel text-slate-800 pl-9 pr-3 py-2 text-xs outline-none focus:border-cobalt placeholder-slate-400 font-mono font-bold rounded-xl transition-all duration-300"
                />
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-row gap-2">
                {/* Filter Dropdown */}
                <div className="relative flex-1 sm:flex-none">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-canvas border border-steel text-slate-800 font-bold pl-3 pr-8 py-2 text-xs outline-none focus:border-cobalt font-mono uppercase appearance-none cursor-pointer rounded-xl transition-all duration-300"
                  >
                    <option value="ALL">FILTER: STATUS</option>
                    <option value="PENDING">PENDING</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-700">
                    <SlidersHorizontal className="h-3 w-3" />
                  </div>
                </div>

                {/* Priority Filter */}
                <div className="relative flex-1 sm:flex-none">
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="w-full bg-canvas border border-steel text-slate-800 font-bold pl-3 pr-8 py-2 text-xs outline-none focus:border-cobalt font-mono uppercase appearance-none cursor-pointer rounded-xl transition-all duration-300"
                  >
                    <option value="ALL">PRIORITY: ALL</option>
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-700">
                    <SlidersHorizontal className="h-3 w-3" />
                  </div>
                </div>

                {/* Sort Dropdown */}
                <div className="relative flex-1 sm:flex-none">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full bg-canvas border border-steel text-slate-800 font-bold pl-3 pr-8 py-2 text-xs outline-none focus:border-cobalt font-mono uppercase appearance-none cursor-pointer rounded-xl transition-all duration-300"
                  >
                    <option value="CREATED_DESC">SORT: NEWEST</option>
                    <option value="CREATED_ASC">SORT: OLDEST</option>
                    <option value="DUE_DATE_ASC">SORT: DUE DATE</option>
                    <option value="PRIORITY_DESC">SORT: HIGHEST</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-700">
                    <SlidersHorizontal className="h-3 w-3" />
                  </div>
                </div>

                {/* Owner Email Filter - Admin Only */}
                {isAdmin && (
                  <div className="relative flex-1 sm:flex-none">
                    <select
                      value={ownerFilter}
                      onChange={(e) => setOwnerFilter(e.target.value)}
                      className="w-full bg-canvas border border-steel text-slate-800 font-bold pl-3 pr-8 py-2 text-xs outline-none focus:border-cobalt font-mono uppercase appearance-none cursor-pointer rounded-xl transition-all duration-300"
                    >
                      <option value="ALL">OWNER: ALL</option>
                      {allUsers.length === 0 ? (
                        Array.from(new Set(tasks.map(t => t.user?.email || 'user@primetrade.ai'))).map(email => (
                          <option key={email} value={email}>{email}</option>
                        ))
                      ) : (
                        allUsers.map(u => (
                          <option key={u.email} value={u.email}>{u.email}</option>
                        ))
                      )}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-700">
                      <SlidersHorizontal className="h-3 w-3" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-steel pt-3">
              <div className="flex gap-2">
                <button
                  onClick={() => fetchTasks(false)}
                  className="px-3 py-2 border border-steel hover:bg-lavenderBg text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 rounded-xl transition-all duration-300 active:scale-95 cursor-pointer text-slate-800"
                  title="Sync Workspace"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-[#4B0082]' : 'text-slate-800'}`} />
                </button>

                {isAdmin && (
                  <button
                    onClick={handleBulkComplete}
                    className="px-3 py-2 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 rounded-xl transition-all duration-300 active:scale-95 cursor-pointer"
                    title="Mark All Tasks Completed"
                  >
                    <CheckSquare className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Bulk Complete</span>
                  </button>
                )}
              </div>

              <button
                onClick={openCreateModal}
                className="bg-[#4B0082] text-white px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider hover:bg-opacity-90 shadow-smooth hover:-translate-y-0.5 active:translate-y-0 flex items-center space-x-1.5 rounded-xl transition-all duration-300 cursor-pointer"
              >
                <Plus className="h-4 w-4 text-white" />
                <span>ADD TASK RECORD</span>
              </button>
            </div>
          </section>

          {/* Task Grid Workspace */}
          <section className={`bg-surface border relative rounded-2xl overflow-hidden shadow-smoothLg ${
            isAdmin ? 'border-rose-250' : 'border-steel'
          }`}>
            <div className={`px-6 py-2.5 border-b flex items-center justify-between text-[10px] font-mono uppercase tracking-widest font-black ${
              isAdmin ? 'bg-rose-50/50 border-rose-200 text-rose-600' : 'bg-lavenderBg border-steel text-[#4B0082]'
            }`}>
              <span>DATABASE TABLE VIEW</span>
              <span>RECORDS: {filteredTasks.length} / {tasks.length}</span>
            </div>

            {isLoading ? (
              <div className="h-64 flex flex-col items-center justify-center space-y-3 font-mono text-xs text-slate-500 font-bold">
                <RefreshCw className="h-6 w-6 animate-spin text-[#4B0082]" />
                <span>SYNCING DATA FLOWS...</span>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center space-y-2 text-center p-6">
                <FolderOpen className="h-8 w-8 text-slate-600 mb-2" />
                <div className="text-xs font-mono text-slate-400 uppercase tracking-wider font-bold">
                  NO RECORDS IDENTIFIED
                </div>
                <p className="text-xs text-slate-500 max-w-sm mt-1 font-semibold">
                  Zero matching instances found. Use the filters above or add a task to seed the table.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-steel bg-[#E6E6FA]/45 text-[10px] font-mono text-slate-700 uppercase tracking-wider font-bold">
                        <th className="py-3 px-6">Task Record ID</th>
                        <th className="py-3 px-6">Priority</th>
                        <th className="py-3 px-6">Status Flag</th>
                        {isAdmin && <th className="py-3 px-6 text-rose-600 font-extrabold">Owner Profile</th>}
                        <th className="py-3 px-6">Due Date</th>
                        <th className="py-3 px-6">Timestamp Created</th>
                        <th className="py-3 px-6 text-right">Transactions</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-700 font-medium text-xs md:text-sm">
                      {paginatedTasks.map((task, idx) => (
                        <tr
                          key={task.id}
                          className={`border-b border-steel/60 hover:bg-lavenderBg/30 transition-colors duration-700 ${
                            idx % 2 === 0 ? 'bg-transparent' : 'bg-canvas/40'
                          }`}
                        >
                          <td className="py-4 px-6 max-w-md">
                            <div className="font-bold text-sm text-slate-800 tracking-tight break-words">
                              {task.title}
                            </div>
                            {task.description && (
                              <div className="text-xs text-slate-600 mt-1 break-words leading-relaxed max-w-xs md:max-w-md font-semibold">
                                {task.description}
                              </div>
                            )}
                            <div className="text-[9px] font-mono text-slate-500 mt-1.5 uppercase font-bold">
                              UUID: {task.id}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className={`px-2 py-0.5 border text-[10px] font-mono font-bold tracking-wider uppercase rounded-lg ${getPriorityStyles(task.priority)}`}>
                              {task.priority || 'MEDIUM'}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <StatusBadge status={task.status} />
                          </td>
                          {isAdmin && (
                            <td className="py-4 px-6">
                              <span className="text-xs font-mono text-rose-500 font-extrabold uppercase">
                                {task.user?.email || 'N/A'}
                              </span>
                            </td>
                          )}
                          <td className="py-4 px-6 text-xs text-slate-600 font-mono font-bold">
                            {task.dueDate ? task.dueDate.split('T')[0] : 'N/A'}
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-600 font-mono font-bold">
                            {formatDate(task.createdAt)}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="inline-flex space-x-2">
                              <button
                                onClick={() => openEditModal(task)}
                                className="p-1.5 border border-steel hover:border-cyanAccent hover:text-cyanAccent rounded-lg transition-all duration-300 cursor-pointer text-slate-800"
                                title="Edit Record"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => openDeleteModal(task)}
                                className="p-1.5 border border-steel hover:border-crimsonError hover:text-crimsonError rounded-lg transition-all duration-300 cursor-pointer text-slate-800"
                                title="Purge Record"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="px-6 py-4 border-t border-steel bg-[#E6E6FA]/10 flex items-center justify-between font-mono text-xs select-none">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className="px-3 py-1.5 border border-steel rounded-lg text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-lavenderBg/30 transition-all duration-300 font-bold uppercase cursor-pointer"
                    >
                      Previous
                    </button>
                    <div className="flex items-center space-x-2">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`h-8 w-8 rounded-lg border font-bold transition-all duration-300 cursor-pointer ${
                            currentPage === page
                              ? 'bg-[#4B0082] text-white border-[#4B0082]'
                              : 'border-steel text-slate-700 hover:bg-lavenderBg/25'
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                    </div>
                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      className="px-3 py-1.5 border border-steel rounded-lg text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-lavenderBg/30 transition-all duration-300 font-bold uppercase cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>

      {/* Task Modal Form */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        task={currentTask}
      />

      {/* Confirm Deletion Prompt */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Execute Record Termination?"
        message="Warning: This operation will permanently delete this task record from the PostgreSQL cluster. This action is irreversible."
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  );
};
