"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import fetchClient from '../lib/fetchClient';

export default function Profile() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Read current user from cookie
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith('user='));
    const userCookie = match ? match.split('=')[1] : null;
    if (userCookie) {
      try {
        const user = JSON.parse(decodeURIComponent(userCookie));
        setName(user.name || '');
        setEmail(user.email || '');
        setRole(user.role || 'user');
      } catch (e) {
        console.error('Failed to parse user cookie:', e);
      }
    }
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');

    if (password && password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    try {
      const payload = { name };
      if (password) {
        payload.password = password;
      }

      const data = await fetchClient('/users/profile', {
        method: 'PATCH',
        data: payload,
      });

      // Update the user cookie
      document.cookie = `user=${encodeURIComponent(JSON.stringify(data.user))}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;

      setMessage('Profile updated successfully!');
      setPassword('');
      setConfirmPassword('');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="max-w-md my-12 mx-auto px-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold mb-2">My Profile</h2>
        <p className="text-xs text-slate-500 mb-6">Manage your account information and password</p>

        {message && (
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 px-4 py-3 rounded-lg text-sm mb-6 font-semibold">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg text-sm mb-6 font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4 bg-transparent border-0 shadow-none p-0 max-w-full">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Email Address (Cannot change)
            </label>
            <input
              type="email"
              disabled
              value={email}
              className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-not-allowed border-slate-200 dark:border-slate-700 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Role
            </label>
            <span className={`inline-block text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wide ${role === 'admin'
              ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}>
              {role}
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your display name"
              className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-900"
            />
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 my-6 pt-6">
            <h3 className="text-sm font-bold mb-3">Change Password</h3>
            <p className="text-[11px] text-slate-400 mb-4">Leave fields blank if you do not want to update password</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-900"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-primary justify-center items-center py-3 rounded-lg text-sm font-semibold transition-all flex gap-2"
          >
            {isLoading ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </main>
  );
}
