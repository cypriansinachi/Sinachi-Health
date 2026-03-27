"use client";

import { Button, Logo } from '@sinachi/ui';
import { ThemeToggle } from '../../../components/theme/ThemeToggle';

export default function Home() {

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans overflow-x-hidden transition-colors duration-300">
      {/* Navbar Container */}
      <header className="fixed top-0 left-0 right-0 h-20 border-b border-border/40 bg-surface/70 backdrop-blur-xl z-50 px-8 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Logo size={32} variant="short" />
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-text-medium">
            <span className="text-brand-secondary bg-brand-secondary/10 px-4 py-2 rounded-full cursor-pointer transition-all">Dashboard</span>
            <span className="hover:text-brand-secondary cursor-pointer transition-all">Patients</span>
            <span className="hover:text-brand-secondary cursor-pointer transition-all">Appointments</span>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <div className="w-10 h-10 rounded-full bg-brand-secondary/20 flex items-center justify-center text-brand-secondary font-bold ring-2 ring-brand-secondary/10 cursor-pointer">
            DR
          </div>
        </div>
      </header>

      <main className="flex-1 pt-28 px-8 pb-12 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          <div className="animate-fade-in">
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-2">
              Welcome back, Dr. Sinachi.
            </h1>
            <p className="text-text-medium text-lg leading-relaxed">
              You have 12 appointments scheduled for today.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 animate-fade-in animate-delay-1">
            {[
              { label: 'Total Patients', value: '1,248', change: '+12.5%', color: 'var(--brand-primary)' },
              { label: 'Consultations', value: '34', change: '-2.4%', color: 'var(--brand-secondary)' },
              { label: 'Revenue', value: '$12,4k', change: '+3.2%', color: 'var(--success)' }
            ].map((metric) => (
              <div key={metric.label} className="bg-surface p-6 rounded-[1.5rem] shadow-premium border border-border/20 group hover:scale-[1.02] transition-all cursor-pointer">
                <span className="text-sm font-bold text-text-muted uppercase tracking-wider">{metric.label}</span>
                <div className="flex items-end justify-between mt-2">
                  <span className="text-3xl font-black text-foreground">{metric.value}</span>
                  <span className="text-xs font-bold px-2 py-1 rounded-md bg-opacity-10 mb-1" style={{ color: metric.color, backgroundColor: `${metric.color}15` }}>
                    {metric.change}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Table-like Section Placeholder */}
          <div className="bg-surface rounded-[2rem] p-8 shadow-premium border border-border/20 flex-1 animate-fade-in animate-delay-2 min-h-[400px]">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-foreground">Today&apos;s Schedule</h2>
              <Button variant="outline" size="sm">View All</Button>
            </div>
            <div className="flex flex-col gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-background/50 transition-all border border-transparent hover:border-border/40 cursor-pointer">
                  <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                    <span className="font-bold">0{i}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-foreground">Patient Appointment #{i}04</h4>
                    <p className="text-sm text-text-muted">Ongoing Checkup • Routine</p>
                  </div>
                  <span className="text-sm font-bold text-brand-secondary">09:30 AM</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar / Appointment Panel inspired by Image 2 */}
        <aside className="lg:col-span-4 flex flex-col gap-8">
          <div className="bg-gradient-to-br from-brand-primary via-brand-secondary to-brand-accent p-8 rounded-[2.5rem] text-white shadow-premium min-h-[600px] flex flex-col animate-fade-in animate-delay-1 overflow-hidden relative group">
            <div className="absolute inset-0 bg-white/5 backdrop-blur-[2px] opacity-20" />

            <header className="relative z-10 flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold">Upcoming Appointments</h3>
              <Button size="sm" className="bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border-0 rounded-xl">Add New</Button>
            </header>

            <div className="relative z-10 space-y-4">
              {[
                { name: 'Mia Smith', time: '09:30 AM', status: 'In Review' },
                { name: 'Sam Johnson', time: '10:45 AM', status: 'Pending' },
                { name: 'Liam Carter', time: '02:00 PM', status: 'Scheduled' }
              ].map((apt) => (
                <div key={apt.name} className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-[1.5rem] group hover:bg-white/20 transition-all cursor-pointer">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-lg">{apt.name}</span>
                    <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-2 py-1 rounded-md">{apt.status}</span>
                  </div>
                  <span className="text-sm opacity-80 font-medium">{apt.time} • Virtual Consultation</span>
                </div>
              ))}
            </div>

            <footer className="relative z-10 mt-auto pt-8 border-t border-white/10">
              <Button size="lg" className="w-full bg-white text-brand-secondary font-black py-4 rounded-3xl shadow-xl hover:scale-105 transition-all">Go to Calendar</Button>
            </footer>
          </div>
        </aside>
      </main>
    </div>
  );
}
