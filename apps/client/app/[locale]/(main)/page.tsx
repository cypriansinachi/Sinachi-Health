"use client";

import { Button, Logo } from '@sinachi/ui';
import { useRouter } from '@/i18n/routing';
import { useQueryState } from 'nuqs';

export default function MarketingPage() {
  const [, setAppointment] = useQueryState('appointment');
  const router = useRouter();

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground animate-fade-in transition-colors duration-300">
      {/* Premium Navbar */}
      <nav className="fixed top-0 left-0 right-0 h-20 border-b border-border/10 bg-surface/50 backdrop-blur-2xl z-50 flex items-center justify-between px-12">
        <Logo size={40} variant="full" />
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-text-muted">
          <span className="hover:text-brand-primary cursor-pointer transition-all">Platform</span>
          <span className="hover:text-brand-primary cursor-pointer transition-all">For Providers</span>
          <span className="hover:text-brand-primary cursor-pointer transition-all">Pricing</span>
          <span className="hover:text-brand-primary cursor-pointer transition-all">Resources</span>
        </div>
        <div className="flex items-center gap-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden sm:inline-flex border-none text-text-medium hover:bg-surface/10 cursor-pointer"
            onClick={() => router.push('/portal')}
          >
            Log in
          </Button>
          <Button
            type="button"
            size="sm"
            className="shadow-premium px-6 cursor-pointer"
            onClick={() => router.push('/portal/patient')}
          >
            Join Sinachi
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 pt-32 px-6">
        <section className="max-w-6xl mx-auto py-20 flex flex-col items-center text-center gap-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-primary/20 bg-brand-primary/5 text-xs font-bold text-brand-primary uppercase tracking-[0.2em] animate-fade-in animate-delay-1">
             The Future of Medical Care
          </div>
          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight leading-[1.05] animate-fade-in animate-delay-1 max-w-4xl">
             Your Health, Unified in One <span className="text-gradient">Hub.</span>
          </h1>
          <p className="text-xl text-text-medium max-w-2xl leading-relaxed animate-fade-in animate-delay-2">
             Sinachi Health seamlessly connects your medical records, doctors, and healthcare network into a single, professional portal. Build your Tribe, manage your wallet, and own your care.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-8 animate-fade-in animate-delay-3">
             <Button 
               size="lg" 
               className="px-10 h-16 text-lg shadow-premium cursor-pointer"
               onClick={() => setAppointment('new')}
             >
               Get Started free
             </Button>
             <Button size="lg" variant="outline" className="px-10 h-16 text-lg border-2 hover:bg-surface/5">Explore our features</Button>
          </div>
        </section>

        {/* Feature Teasers */}
        <section className="max-w-7xl mx-auto py-32 grid grid-cols-1 md:grid-cols-3 gap-10 animate-fade-in animate-delay-4">
          {[
            { title: 'Clinical Precision', desc: 'Secure, unified medical records accessible instantly across all your devices.' },
            { title: 'Global Network', desc: 'Find providers, pharmacies, and diagnostic centers directly from your portal.' },
            { title: 'Health Wallet', desc: 'A dedicated financial ecosystem for easy clinic payments and pharmaceutical shopping.' }
          ].map((feature, i) => (
            <div key={i} className="bg-surface/30 backdrop-blur-xl p-10 rounded-[2.5rem] border border-border/10 shadow-premium hover:scale-[1.02] transition-all cursor-default">
              <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
              <p className="text-text-medium leading-relaxed font-medium opacity-80">{feature.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="py-20 border-t border-border/10">
        <div className="max-w-7xl mx-auto px-12 flex flex-col items-center gap-6">
          <Logo size={32} variant="short" className="opacity-50 grayscale hover:grayscale-0 transition-all cursor-pointer" />
          <p className="text-sm text-text-muted font-medium">© 2026 Sinachi Health. Engineered for the life you live.</p>
        </div>
      </footer>
    </div>
  );
}
