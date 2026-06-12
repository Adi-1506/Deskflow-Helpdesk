"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import fetchClient from '../../lib/fetchClient';
import { formatDateISO, formatDateTimeISO } from '../../lib/formatDate';
import DeleteButton from './DeleteButton';
import Link from 'next/link';

export default function TicketDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  // States for new features
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  
  const [agents, setAgents] = useState([]);
  const [statusChanging, setStatusChanging] = useState(false);
  const [assigningAgent, setAssigningAgent] = useState(false);

  const loadTicket = async (currentUser) => {
    try {
      const data = await fetchClient(`/tickets/${id}`);
      setTicket(data);

      // Fetch admins/agents if the current user is an admin
      if (currentUser && currentUser.role === 'admin') {
        const usersList = await fetchClient('/admin/users');
        // Filter to show all admins (as agents)
        setAgents(usersList.filter(u => u.role === 'admin'));
      }
    } catch (err) {
      console.error('Failed to fetch ticket details:', err.message);
      setError(err.message || 'Ticket not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 1. Get logged-in user cookie
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith('user='));
    const userCookie = match ? match.split('=')[1] : null;
    let currentUser = null;
    if (userCookie) {
      try {
        currentUser = JSON.parse(decodeURIComponent(userCookie));
        setUser(currentUser);
      } catch (e) {
        console.error('Failed to parse user cookie:', e);
      }
    }

    if (id) {
      loadTicket(currentUser);
    }
  }, [id]);

  // Handle status update
  const handleStatusChange = async (newStatus) => {
    setStatusChanging(true);
    try {
      const updatedTicket = await fetchClient(`/tickets/${id}/status`, {
        method: 'PATCH',
        data: { status: newStatus },
      });
      setTicket(updatedTicket);
    } catch (err) {
      alert(err.message || 'Failed to update status');
    } finally {
      setStatusChanging(false);
    }
  };

  // Handle agent assignment
  const handleAssignAgent = async (email) => {
    setAssigningAgent(true);
    try {
      const updatedTicket = await fetchClient(`/tickets/${id}/assign`, {
        method: 'PATCH',
        data: { assignedToEmail: email || null },
      });
      setTicket(updatedTicket);
    } catch (err) {
      alert(err.message || 'Failed to assign agent');
    } finally {
      setAssigningAgent(false);
    }
  };

  // Handle comment submit
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingComment(true);
    try {
      const updatedTicket = await fetchClient(`/tickets/${id}/comments`, {
        method: 'POST',
        data: { body: newComment },
      });
      setTicket(updatedTicket);
      setNewComment('');
    } catch (err) {
      alert(err.message || 'Failed to post comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <main>
        <div className="text-center py-16">
          <svg className="animate-spin h-8 w-8 text-primary mx-auto mb-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-slate-500 text-sm">Loading ticket details...</p>
        </div>
      </main>
    );
  }

  if (!ticket) {
    return (
      <main>
        <div className="text-center py-12">
          <p className="text-red-500 mb-6 font-bold">{error || 'Ticket not found'}</p>
          <button onClick={() => router.push('/tickets')} className="btn-primary inline-flex mx-auto">
            Back to Tickets
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl my-8 mx-auto px-4">
      {/* Back to tickets link */}
      <Link href="/tickets" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1 mb-6">
        ← Back to Support Tickets
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Ticket Content Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Ticket Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-start gap-4 mb-4">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Ticket #{ticket._id.substring(ticket._id.length - 6)}
                </span>
                <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white leading-tight">
                  {ticket.title}
                </h2>
              </div>
              
              <div className="flex flex-col items-end gap-2">
                <span className={`pill ${ticket.priority}`}>
                  {ticket.priority} priority
                </span>
                <span className={`badge-status-${ticket.status.replace(' ', '-')}`}>
                  {ticket.status}
                </span>
              </div>
            </div>

            <div className="border-t border-b border-slate-100 dark:border-slate-800 py-3 my-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
              <span>Created: <strong>{formatDateISO(ticket.createdAt)}</strong></span>
              <span>By: <strong>{ticket.user_email}</strong></span>
            </div>

            <p className="text-slate-600 dark:text-slate-300 text-sm whitespace-pre-line leading-relaxed mb-6">
              {ticket.body}
            </p>

            {/* Delete button (Admin or Owner) */}
            {user && (user.email === ticket.user_email || user.role === 'admin') && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <DeleteButton ticketId={ticket._id} />
              </div>
            )}
          </div>

          {/* Comments/Replies Thread */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Replies ({ticket.comments?.length || 0})
            </h3>

            {/* Comments List */}
            <div className="space-y-4 mb-6">
              {ticket.comments && ticket.comments.length > 0 ? (
                ticket.comments.map((comment, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between items-center mb-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{comment.authorName}</span>
                        {comment.authorEmail === ticket.user_email && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 bg-blue-100 text-blue-700 rounded uppercase">Owner</span>
                        )}
                        {comment.authorEmail !== ticket.user_email && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 bg-purple-100 text-purple-700 rounded uppercase">Staff</span>
                        )}
                      </div>
                      <span className="text-slate-400">{formatDateTimeISO(comment.createdAt)}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-sm whitespace-pre-line leading-relaxed">
                      {comment.body}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-center text-xs text-slate-400 py-4">No comments or replies yet. Post one below!</p>
              )}
            </div>

            {/* Post comment form */}
            <form onSubmit={handleAddComment} className="bg-transparent shadow-none border-0 p-0 max-w-full">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Post a Reply
              </label>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Type your reply here..."
                required
                rows={3}
                className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-900"
              />
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={isSubmittingComment}
                  className="btn-primary px-4 py-2"
                >
                  {isSubmittingComment ? 'Sending...' : 'Reply'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar Info Column */}
        <div className="space-y-6">
          {/* Ticket Settings / Actions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Settings</h3>

            {/* Status Selector (Admins & Owners) */}
            {user && (user.role === 'admin' || user.email === ticket.user_email) && (
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Change Status
                </label>
                <select
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={statusChanging}
                  className="w-full text-sm rounded-lg py-2"
                >
                  <option value="open">Open</option>
                  <option value="in progress">In Progress</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            )}

            {/* Agent Assignee (Admins only) */}
            {user && user.role === 'admin' && (
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Assign Agent
                </label>
                <select
                  value={ticket.assignedToEmail || ''}
                  onChange={(e) => handleAssignAgent(e.target.value)}
                  disabled={assigningAgent}
                  className="w-full text-sm rounded-lg py-2"
                >
                  <option value="">-- Unassigned --</option>
                  {agents.map((agent) => (
                    <option key={agent._id} value={agent.email}>
                      {agent.name} ({agent.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Assigned to Info (For regular users) */}
            {user && user.role !== 'admin' && (
              <div className="text-xs space-y-1">
                <span className="block text-slate-400 font-bold uppercase text-[10px]">Assigned Support Agent</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {ticket.assignedToEmail || 'Assignee Pending'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
