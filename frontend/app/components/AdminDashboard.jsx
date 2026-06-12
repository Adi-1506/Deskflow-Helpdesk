"use client";

import React from 'react';
import Link from 'next/link';

export default function AdminDashboard({ tickets, users, currentUser }) {
  function priorityBadge(priority) {
    if (priority === 'high') return 'badge-high';
    if (priority === 'medium') return 'badge-medium';
    return 'badge-low';
  }

  const activeTickets = tickets.filter(t => t.status !== 'closed');

  // Stats calculation
  const totalTickets = tickets.length;
  const activeUsers = users.length;
  const adminsCount = users.filter(u => u.role === 'admin').length;
  const highPriorityCount = tickets.filter(t => t.priority === 'high').length;
  const mediumPriorityCount = tickets.filter(t => t.priority === 'medium').length;
  const lowPriorityCount = tickets.filter(t => t.priority === 'low').length;

  const openCount = tickets.filter(t => t.status === 'open').length;
  const inProgressCount = tickets.filter(t => t.status === 'in progress').length;
  const closedCount = tickets.filter(t => t.status === 'closed').length;

  return (
    <div className="space-y-8">
      {/* Welcome Card */}
      <div className="dashboard-welcome-card-plain flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="dashboard-title">Admin Dashboard</h2>
            <span className="badge-admin">Admin Control</span>
          </div>
          <p className="dashboard-subtitle">
            Welcome back, <span className="font-bold text-primary">{currentUser?.name || 'Admin'}</span>.
            Oversee active support tickets and user statistics.
          </p>
        </div>
        <div>
          <Link href="/tickets/create" className="btn-primary text-xs px-4 py-2 font-bold flex items-center gap-1.5">
            Create Ticket
          </Link>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div>
        <h3 className="section-heading mb-4">System Overview</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-card-label">Total Tickets</span>
            <p className="stat-card-value">{totalTickets}</p>
          </div>
          <div className="stat-card">
            <span className="stat-card-label">Registered Users</span>
            <p className="stat-card-value">{activeUsers}</p>
          </div>
          <div className="stat-card-purple">
            <span className="stat-card-label-purple">Admins</span>
            <p className="stat-card-value-purple">{adminsCount}</p>
          </div>
          <div className="stat-card-emerald">
            <span className="stat-card-label-emerald">Closed Tickets</span>
            <p className="stat-card-value-emerald">{closedCount}</p>
          </div>
        </div>
      </div>

      {/* Priority & Status Breakdown Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Priority Counts */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Tickets by Priority</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-red-50 dark:bg-red-950/20 p-4 rounded-xl">
              <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase">High</span>
              <p className="text-2xl font-extrabold text-red-700 dark:text-red-300 mt-1">{highPriorityCount}</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-xl">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">Medium</span>
              <p className="text-2xl font-extrabold text-blue-700 dark:text-blue-300 mt-1">{mediumPriorityCount}</p>
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-950/20 p-4 rounded-xl">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Low</span>
              <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">{lowPriorityCount}</p>
            </div>
          </div>
        </div>

        {/* Status Counts */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Tickets by Status</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-yellow-50 dark:bg-yellow-950/20 p-4 rounded-xl">
              <span className="text-xs font-bold text-yellow-600 dark:text-yellow-400 uppercase">Open</span>
              <p className="text-2xl font-extrabold text-yellow-700 dark:text-yellow-300 mt-1">{openCount}</p>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-950/20 p-4 rounded-xl">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">In Progress</span>
              <p className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300 mt-1">{inProgressCount}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Closed</span>
              <p className="text-2xl font-extrabold text-slate-700 dark:text-slate-300 mt-1">{closedCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="section-heading mb-0 flex items-center gap-2">
            <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Active Tickets ({activeTickets.length})
          </h3>
        </div>

        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
          {activeTickets.map((ticket) => (
            <div key={ticket._id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm hover:shadow-md transition-all">
              <Link href={`/tickets/${ticket._id}`} className="block">
                <div className="flex justify-between items-start gap-4">
                  <h5 className="font-bold text-sm text-slate-800 dark:text-white truncate">
                    {ticket.title}
                  </h5>
                  <div className="flex gap-2 items-center flex-shrink-0">
                    <span className={priorityBadge(ticket.priority)}>
                      {ticket.priority}
                    </span>
                    <span className={`badge-status-${ticket.status.replace(' ', '-')}`}>
                      {ticket.status}
                    </span>
                  </div>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-xs truncate mt-1">
                  {ticket.body}
                </p>
                <div className="text-[10px] text-slate-400 mt-2 flex justify-between">
                  <span>By {ticket.user_email}</span>
                  <span>Assigned to: <strong className="text-slate-600 dark:text-slate-300">{ticket.assignedToEmail || 'Unassigned'}</strong></span>
                </div>
              </Link>
            </div>
          ))}

          {activeTickets.length === 0 && (
            <div className="empty-state">
              <p className="empty-state-text">No active support tickets found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
