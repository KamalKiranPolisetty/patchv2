'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface NavbarProps {
  username: string;
}

export default function Navbar({ username }: NavbarProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <nav
      data-testid="navbar"
      className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm"
    >
      <Link href="/" data-testid="nav-logo-link" className="flex items-center gap-2 font-bold text-indigo-600 text-xl">
        <svg data-testid="nav-logo" width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Patch logo">
          <rect width="28" height="28" rx="6" fill="#6366f1" />
          <path d="M8 14h12M14 8v12" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <span data-testid="nav-brand-name">Patch</span>
      </Link>

      <div className="flex items-center gap-4 sm:gap-6" data-testid="nav-right-section">
        <span data-testid="nav-user-greeting" className="text-slate-600 text-sm hidden sm:block">
          Welcome, <span className="font-semibold text-slate-800">{username}</span>
        </span>
        <Link
          href="/incidents"
          data-testid="nav-incidents-link"
          className="text-slate-600 hover:text-indigo-600 text-sm font-medium transition-colors"
        >
          Incidents
        </Link>
        <button
          onClick={handleLogout}
          data-testid="nav-logout-btn"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-3 py-1.5 rounded-lg font-medium transition-colors"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
