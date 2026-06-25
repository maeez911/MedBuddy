import { Activity, LayoutDashboard, Apple, TrendingUp, MessageSquare } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Sidebar() {
  const { currentTab, setCurrentTab } = useAppContext();

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'nutrition', icon: Apple, label: 'Nutrition Guidance' },
    { id: 'timeline', icon: TrendingUp, label: 'Timeline & Trends' },
    { id: 'chat', icon: MessageSquare, label: 'Consult AI' }
  ];

  return (
    <aside className="w-full md:w-64 bg-navy-dark border-r border-slate-800 flex-shrink-0 flex-col hidden md:flex h-full">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-7 h-7 bg-teal flex items-center justify-center rounded-sm">
          <Activity className="text-white w-4 h-4" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-white">MedBuddy</h1>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-1 overflow-y-auto">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-2 px-3">Analysis</div>

        {navItems.map(item => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-sm w-full text-left
                ${isActive ? 'active bg-white/5 border-l-2 border-teal text-white' 
                           : 'text-slate-300 hover:bg-white/5 hover:text-slate-200'}`}
            >
              <Icon className="w-4 h-4" /> {item.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-500 flex justify-between items-center">
        <span>System Online</span>
        <div className="w-2 h-2 rounded-full bg-status-green"></div>
      </div>
    </aside>
  );
}
