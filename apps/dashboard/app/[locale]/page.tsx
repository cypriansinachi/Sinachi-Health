"use client";

import { Button, ThemeToggle } from '@sinachi/ui';
import {useTranslations} from 'next-intl';

export default function Home() {
  const t = useTranslations('Dashboard');

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-50 dark:bg-brand-blue dark:text-gray-100 font-sans">
      <main className="flex flex-col gap-8 items-center max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          {t('title')}
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          {t('description')}
        </p>

        <div className="flex gap-4 items-center">
          <ThemeToggle />
          <Button onClick={() => console.log('Button Clicked!')}>
            {t('button')}
          </Button>
        </div>

      </main>
    </div>
  );
}
