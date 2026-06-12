"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import fetchClient from "../../lib/fetchClient";

export default function CreateForm() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState('low');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      await fetchClient('/tickets', {
        method: 'POST',
        data: { title, body, priority },
      });

      setSuccess(true);
      
      // Delay redirection by 2 seconds to show confirmation message
      setTimeout(() => {
        router.refresh();
        router.push('/tickets');
      }, 2000);

    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl shadow-md">
      {error && (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 px-4 py-3 rounded-lg text-sm mb-4 font-bold">
          Ticket created successfully! Redirecting...
        </div>
      )}
      
      <label className="block text-sm font-semibold mb-2">
        <span>Title:</span>
        <input
          required
          type="text"
          onChange={(e) => setTitle(e.target.value)}
          value={title}
          placeholder="Enter a descriptive title..."
          className="w-full mt-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-900"
          disabled={isLoading || success}
        />
      </label>

      <label className="block text-sm font-semibold mb-2">
        <span>Body:</span>
        <textarea
          required
          rows={5}
          onChange={(e) => setBody(e.target.value)}
          value={body}
          placeholder="Describe your issue in detail..."
          className="w-full mt-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-900"
          disabled={isLoading || success}
        />
        <span className="block text-xs text-slate-400 dark:text-slate-500 mt-1 text-right font-normal">
          Characters: {body.length}
        </span>
      </label>

      <label className="block text-sm font-semibold mb-6">
        <span>Priority:</span>
        <select
          onChange={(e) => setPriority(e.target.value)}
          value={priority}
          className="w-full mt-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-900"
          disabled={isLoading || success}
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
      </label>

      <button
        className="w-full btn-primary justify-center py-3 rounded-lg text-sm font-bold shadow-md transition-all flex items-center gap-2"
        disabled={isLoading || success}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Creating...
          </>
        ) : (
          'Submit Ticket'
        )}
      </button>
    </form>
  );
}