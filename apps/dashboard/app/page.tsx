"use client";

import { Button, ThemeToggle } from '@aura/ui';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-50 dark:bg-brand-blue dark:text-gray-100 font-sans">
      <main className="flex flex-col gap-8 items-center max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          Welcome to Aura Health Dashboard
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          This page proves the <code className="bg-gray-200 dark:bg-slate-800 px-2 rounded">@aura/ui</code> and Tailwind configuration is working perfectly!
        </p>

        <div className="flex gap-4 items-center">
          <ThemeToggle />
          <Button onClick={() => console.log('Button Clicked!')}>
            Click Me (Styled from @aura/ui)
          </Button>
        </div>

      </main>
    </div>
  );
}
