import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import clsx from 'clsx';

interface ThemeToggleProps {
  className?: string;
}

export default function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={clsx(
        "p-2.5 rounded-full transition-all duration-300 relative overflow-hidden group",
        "bg-slate-200 dark:bg-white/10 hover:bg-white/20 text-slate-800 dark:text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-slate-900 dark:text-white",
        "border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-sm",
        "flex items-center justify-center",
        className
      )}
      aria-label="Toggle theme"
    >
      <div className="relative w-5 h-5">
        <Sun className={clsx(
          "absolute inset-0 w-full h-full transition-all duration-300 transform",
          theme === 'dark' ? "scale-0 opacity-0 rotate-90" : "scale-100 opacity-100 rotate-0"
        )} />
        <Moon className={clsx(
          "absolute inset-0 w-full h-full transition-all duration-300 transform",
          theme === 'light' ? "scale-0 opacity-0 -rotate-90" : "scale-100 opacity-100 rotate-0"
        )} />
      </div>
    </button>
  );
}
