import { 
  Users, 
  LayoutDashboard, 
  Hospital, 
  Settings, 
  Activity, 
  Bell, 
  Search,
  ShieldCheck,
  TrendingUp,
  CreditCard
} from 'lucide-react';
import { Button, Logo } from '@sinachi/ui';
import { ThemeToggle } from './components/theme/ThemeToggle';
import { useQueryState } from 'nuqs';

function App() {
  const [, setView] = useQueryState('view');
  const [, setItem] = useQueryState('item');
  const [, setUser] = useQueryState('user');

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-72 border-r border-border/40 bg-surface/30 backdrop-blur-xl flex flex-col p-6 gap-8">
        <Logo size={32} variant="short" />
        
        <nav className="flex-1 flex flex-col gap-2">
          <NavItem icon={<LayoutDashboard size={20} />} label="Overview" active />
          <NavItem icon={<Hospital size={20} />} label="Clinics" />
          <NavItem icon={<Users size={20} />} label="Doctors" />
          <NavItem icon={<Activity size={20} />} label="System Pulse" />
          <NavItem icon={<ShieldCheck size={20} />} label="Verifications" />
          <NavItem icon={<CreditCard size={20} />} label="Transactions" />
          
          <div className="mt-8 pt-8 border-t border-border/10 flex flex-col gap-2">
             <div onClick={() => { setView('settings'); setUser('self'); }}>
               <NavItem icon={<Settings size={20} />} label="Settings" />
             </div>
          </div>
        </nav>

        <div className="bg-brand-primary/5 rounded-2xl p-4 border border-brand-primary/10">
          <p className="text-xs font-bold text-brand-primary uppercase tracking-widest mb-1 text-center">System Status</p>
          <div className="flex items-center justify-center gap-2">
             <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
             <span className="text-sm font-semibold opacity-80 text-center">All Systems Operational</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 border-b border-border/40 flex items-center justify-between px-10 bg-surface/30 backdrop-blur-xl">
          <div className="flex items-center gap-4 bg-surface/60 border border-border/20 px-4 py-2 rounded-xl w-96 group focus-within:ring-2 focus-within:ring-brand-primary/20 transition-all">
            <Search size={18} className="text-text-muted" />
            <input type="text" placeholder="Search clinics, docs, or logs..." className="bg-transparent border-none outline-none text-sm w-full" />
          </div>

          <div className="flex items-center gap-6">
            <ThemeToggle />
            <div className="relative cursor-pointer hover:scale-105 transition-transform">
              <Bell size={22} className="text-text-muted" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-brand-accent rounded-full border-2 border-background text-[8px] font-black flex items-center justify-center text-white">3</div>
            </div>
            <div className="flex items-center gap-3 pl-6 border-l border-border/20">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold leading-none">Admin User</p>
                <p className="text-[10px] uppercase font-black text-brand-primary tracking-tighter mt-1">Super Admin</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary shadow-premium" />
            </div>
          </div>
        </header>

        {/* Dashboard Area */}
        <div className="flex-1 overflow-y-auto p-10 flex flex-col gap-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black tracking-tight">Admin Backoffice</h1>
              <p className="text-text-muted font-medium mt-1">Monitoring the heartbeat of Sinachi Health.</p>
            </div>
            <Button className="rounded-2xl shadow-premium px-8">Generate System Report</Button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard label="Total Revenue" value="$42,380.00" trend="+12.5%" icon={<TrendingUp size={24} />} color="var(--brand-primary)" />
            <StatCard label="Active Clinics" value="154" trend="+4" icon={<Hospital size={24} />} color="var(--brand-secondary)" />
            <StatCard label="Patients Registered" value="12,482" trend="+340" icon={<Users size={24} />} color="var(--success)" />
            <StatCard label="Pending Verifications" value="28" trend="Urgent" icon={<ShieldCheck size={24} />} color="var(--brand-accent)" />
          </div>

          {/* Recent Action Mockup */}
          <section className="bg-surface/50 rounded-[2.5rem] border border-border/40 p-8 shadow-premium flex flex-col gap-8">
             <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Recent System Activity</h2>
                <Button variant="ghost" size="sm" className="font-bold underline">View All Logs</Button>
             </div>
             
             <div className="flex flex-col">
                {[
                  { id: "SMC-01", name: "St. Mary Medical Center", action: "Completed Registration", time: "12 mins ago", status: "success" },
                  { id: "DR-01", name: "Dr. James Wilson", action: "Requested License Verification", time: "45 mins ago", status: "pending" },
                  { id: "PH-01", name: "Global Rx Pharmacy", action: "Updated Inventory Listing", time: "2 hours ago", status: "success" },
                  { id: "SYS-01", name: "System Update", action: "Deployment v2.4.1 successful", time: "4 hours ago", status: "system" }
                ].map((item, i) => (
                  <div key={i} onClick={() => setItem(item.id)} className="flex items-center justify-between py-5 border-b border-border/10 last:border-0 hover:bg-surface/50 px-4 rounded-xl transition-all cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-brand-primary border border-border/40 group-hover:scale-110 transition-transform">
                        <Activity size={18} />
                      </div>
                      <div>
                        <p className="font-bold">{item.name}</p>
                        <p className="text-sm text-text-muted">{item.action}</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-xs font-bold text-text-muted uppercase tracking-widest">{item.time}</p>
                    </div>
                  </div>
                ))}
             </div>
          </section>
        </div>
      </main>
    </div>
  )
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-all ${
      active 
        ? 'bg-brand-primary text-white shadow-premium font-bold translate-x-1' 
        : 'text-text-medium hover:bg-brand-primary/10 hover:text-brand-primary'
    }`}>
      {icon}
      <span className="text-sm">{label}</span>
    </div>
  )
}

function StatCard({ label, value, trend, icon, color }: { label: string, value: string, trend: string, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-surface/50 p-6 rounded-[2rem] border border-border/20 shadow-premium flex flex-col gap-4 group hover:scale-[1.03] transition-all cursor-pointer">
      <div className="flex items-center justify-between">
        <div className="p-3 rounded-2xl bg-surface border border-border/40 text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-all shadow-sm" style={{ color }}>
          {icon}
        </div>
        <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-success/10 text-success uppercase tracking-widest" style={trend === 'Urgent' ? { color: 'white', backgroundColor: 'var(--brand-accent)' } : {}}>{trend}</span>
      </div>
      <div>
        <p className="text-xs font-bold text-text-muted tracking-wider uppercase">{label}</p>
        <p className="text-2xl font-black mt-1">{value}</p>
      </div>
    </div>
  )
}

export default App;
