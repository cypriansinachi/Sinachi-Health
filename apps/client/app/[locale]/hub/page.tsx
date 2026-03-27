"use client";

import { Button, Logo } from '@sinachi/ui';
import { useTranslations } from 'next-intl';

export default function HubPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground animate-fade-in transition-colors duration-300">
      {/* Header */}
      <header className="h-20 border-b border-border/10 px-8 flex items-center justify-between bg-surface/40 backdrop-blur-xl fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center gap-3">
          <Logo size={32} variant="icon" />
          <span className="text-lg font-black tracking-tighter">SINACHI <span className="text-brand-primary">HUB</span></span>
        </div>
        <div className="flex gap-4">
          <Button variant="ghost" size="sm">Explore</Button>
          <Button variant="ghost" size="sm">Tribe</Button>
          <Button size="sm">Write Post</Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto pt-32 px-6 w-full flex flex-col gap-12">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-extrabold">Public Feed</h1>
          <p className="text-text-medium">Welcome to the Hub—the central place for health knowledge and community stories.</p>
        </div>

        {/* Categories/Tribe Picker */}
        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
          {['All Posts', 'Healthy Living', 'Medical News', 'Tribe Discussions', 'Doctor Insights', 'Case Studies'].map((cat, i) => (
            <Button key={i} variant={i === 0 ? 'primary' : 'outline'} size="sm" className="whitespace-nowrap px-6 rounded-full">{cat}</Button>
          ))}
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-20">
          {[
            { title: "Building a resilient health tribe: Why community matters", author: "Dr. Sinachi", date: "2 hours ago", color: "var(--brand-primary)" },
            { title: "The medical wallet: Security first for pharmaceutical shopping", author: "Wazima Team", date: "5 hours ago", color: "var(--success)" },
            { title: "Understanding NCDs: Prevention is always better than cure", author: "Prof. Carter", date: "1 day ago", color: "var(--brand-accent)" },
            { title: "Digital healthcare transformation in Western Africa", author: "Journal Med", date: "2 days ago", color: "var(--brand-secondary)" }
          ].map((post, k) => (
            <div key={k} className="group bg-surface hover:shadow-premium p-8 rounded-[2rem] border border-border/20 transition-all cursor-pointer flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-surface ring-1 ring-border rounded-lg text-text-muted">{post.date}</span>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: post.color }} />
              </div>
              <h3 className="text-2xl font-black group-hover:text-brand-primary transition-colors leading-tight">{post.title}</h3>
              <div className="mt-auto flex items-center justify-between pt-6 border-t border-border/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center text-[10px] font-black text-brand-primary">{post.author[0]}</div>
                  <span className="text-sm font-bold opacity-80">{post.author}</span>
                </div>
                <Button variant="ghost" size="sm" className="text-xs font-bold uppercase group-hover:translate-x-1 transition-transform">Read More →</Button>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
