"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import Logo from './logo.jpg';
import LogoutButton from './LogoutButton';
import fetchClient from '../lib/fetchClient';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersOpen, setUsersOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Re-runs every time the route changes
  useEffect(() => {
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith('user='));
    if (match) {
      try {
        const currentUser = JSON.parse(decodeURIComponent(match.split('=')[1]));
        setUser(currentUser);

        if (currentUser.role === 'admin') {
          fetchClient('/admin/users')
            .then(res => setUsers(res || []))
            .catch(err => console.error('Failed to load admin user list:', err));
        }
      } catch (e) {
        console.error('Failed to parse user cookie in Navbar:', e);
        setUser(null);
      }
    } else {
      setUser(null);
      setUsers([]);
    }
  }, [pathname]); // pathname changes on every navigation → re-reads cookie

  // Initialize Dark Mode
  useEffect(() => {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      setDarkMode(true);
    } else {
      document.documentElement.classList.remove('dark');
      setDarkMode(false);
    }
  }, []);

  const toggleDarkMode = () => {
    if (darkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setDarkMode(true);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/tickets?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/tickets');
    }
  };

  return (
    <nav className="flex justify-between items-center py-4 border-b border-gray-200 dark:border-slate-800">
      <div className="flex items-center gap-5">
        <Image
          src={Logo}
          alt='DeskFlow Helpdesk Logo'
          width={70}
          height={70}
          quality={100}
          placeholder='blur'
        />
        <h1 className="text-xl font-bold text-primary font-sans">DeskFlow Helpdesk</h1>
        <Link href='/' className="text-gray-600 hover:text-black dark:text-slate-300 dark:hover:text-white font-semibold transition-all">
          Dashboard
        </Link>

        <Link href='/tickets' className="text-gray-600 hover:text-black dark:text-slate-300 dark:hover:text-white font-semibold transition-all">
          Tickets
        </Link>

        {/* Search Bar */}
        {user && (
          <form onSubmit={handleSearchSubmit} style={{ margin: 0, padding: 0, border: 'none', background: 'transparent', boxShadow: 'none', display: 'flex', alignItems: 'center', width: '220px' }}>
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                margin: 0,
                padding: '6px 14px',
                fontSize: '12px',
                borderRadius: '20px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--input-bg)',
                color: 'var(--input-text)'
              }}
            />
          </form>
        )}

        {/* Admin Users Dropdown - only for admins */}
        {user && user.role === 'admin' && (
          <div className="relative">
            <button
              onClick={() => setUsersOpen(!usersOpen)}
              className="flex items-center gap-1.5 text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 transition-all bg-transparent border-0 px-2 py-1 font-semibold"
            >
              Users
              <svg className={`w-4 h-4 transition-transform duration-200 ${usersOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {usersOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setUsersOpen(false)} />
                <div className="dropdown-menu max-h-80 overflow-y-auto z-50">
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-slate-800 text-[11px] font-bold text-purple-400 uppercase tracking-wider">
                    Admin User List
                  </div>
                  {users.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-gray-400">No users found</div>
                  ) : (
                    users.map((u) => (
                      <Link
                        key={u._id}
                        href={`/admin/users/${u._id}/tickets`}
                        onClick={() => setUsersOpen(false)}
                        className="dropdown-item"
                      >
                        <span className="dropdown-item-title">{u.name}</span>
                        <span className="dropdown-item-desc">{u.email}</span>
                      </Link>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Profile Link */}
        {user && (
          <Link href="/profile" className="text-gray-600 hover:text-black dark:text-slate-300 dark:hover:text-white font-semibold transition-all">
            Profile
          </Link>
        )}

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-gray-500 dark:text-slate-400 transition-all cursor-pointer bg-transparent"
          aria-label="Toggle Dark Mode"
        >
          {darkMode ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
      </div>

      {user ? (
        <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 py-1.5 px-3 rounded-lg dark:bg-slate-800 dark:border-slate-700">
          {user.role && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${
              user.role === 'admin'
                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                : 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300'
            }`}>
              {user.role}
            </span>
          )}
          <span className="text-xs text-gray-600 dark:text-slate-300 font-medium">
            {user.name || user.email}
          </span>
          <LogoutButton />
        </div>
      ) : (
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/login" className="hover:text-primary">Login</Link>
          <Link href="/signup" className="hover:text-primary">Sign Up</Link>
        </div>
      )}
    </nav>
  );
}