"use client";

import React from 'react';
import Link from 'next/link';
import { formatDateISO } from '../lib/formatDate';

export default function UserDashboard({ tickets, user }) {
  function priorityBadge(priority) {
    if (priority === 'high') return 'badge-high';
    if (priority === 'medium') return 'badge-medium';
    return 'badge-low';
  }

  const activeTickets = tickets.filter(t => t.status !== 'closed');
  const highPriorityCount = tickets.filter((t) => t.priority === 'high').length;
  const mediumPriorityCount = tickets.filter((t) => t.priority === 'medium').length;
  const lowPriorityCount = tickets.filter((t) => t.priority === 'low').length;

  return (
    <div className="space-y-8">
      {/* Welcome Card */}
      <div className="dashboard-welcome-card-plain">
        <h2 className="dashboard-title mb-2">
          Welcome back, <span className="text-primary">{user?.name || 'User'}</span>! 👋
        </h2>
        <p className="dashboard-subtitle">
          Manage and track your support tickets here. You can view existing tickets, check their priority, or file new support requests.
        </p>
      </div>

      {/* Stats Row */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-card-label">Total Tickets</span>
          <p className="stat-card-value">{tickets.length}</p>
        </div>
        <div className="stat-card-red">
          <span className="stat-card-label-red">High Priority</span>
          <p className="stat-card-value-red">{highPriorityCount}</p>
        </div>
        <div className="stat-card-blue">
          <span className="stat-card-label-blue">Medium Priority</span>
          <p className="stat-card-value-blue">{mediumPriorityCount}</p>
        </div>
        <div className="stat-card-emerald">
          <span className="stat-card-label-emerald">Low Priority</span>
          <p className="stat-card-value-emerald">{lowPriorityCount}</p>
        </div>
      </div>

      {/* Main content: tickets list + quick actions */}
      <div className="recent-tickets-grid">
        {/* Tickets List */}
        <div className="recent-tickets-list">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
            <h3 className="section-heading mb-6">My Active Tickets ({activeTickets.length})</h3>

            {activeTickets.length === 0 ? (
              <div className="empty-state">
                <p className="empty-state-text mb-4">No active tickets.</p>
                <Link href="/tickets/create" className="btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90">
                  Create Ticket
                </Link>
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {activeTickets.map((ticket) => (
                  <div key={ticket._id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm hover:shadow-md transition-all relative">
                    <Link href={`/tickets/${ticket._id}`} className="block">
                      <div className="flex justify-between items-start gap-4">
                        <h4 className="recent-ticket-title text-slate-800 dark:text-white font-bold">{ticket.title}</h4>
                        <div className="flex gap-2">
                          <span className={priorityBadge(ticket.priority)}>{ticket.priority}</span>
                          <span className={`badge-status-${ticket.status.replace(' ', '-')}`}>{ticket.status}</span>
                        </div>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 truncate">{ticket.body}</p>
                      <div className="text-[10px] text-slate-400 mt-2 flex justify-between">
                        <span>Created: {formatDateISO(ticket.createdAt)}</span>
                        <span>Assigned to: {ticket.assignedToEmail || 'Pending'}</span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div>
          <h3 className="section-heading">Quick Actions</h3>
          <div className="quick-actions-panel">
            <Link href="/tickets/create" className="btn-full-primary">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              Create New Ticket
            </Link>
            <Link href="/tickets" className="btn-full-outline">
              <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              View All Tickets
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
