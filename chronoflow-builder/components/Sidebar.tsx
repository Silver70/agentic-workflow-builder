import React, { useState } from 'react';
import { 
  Search, 
  ChevronDown, 
  ChevronRight,
  Webhook,
  Clock,
  FileInput,
  Mail,
  Globe,
  Database,
  Slack,
  GitBranch,
  Repeat,
  Timer,
  ArrowRightCircle,
  ArrowLeftCircle,
  UserPlus,
  CreditCard
} from 'lucide-react';

interface CategoryProps {
  title: string;
  isOpen: boolean;
  toggle: () => void;
  children: React.ReactNode;
}

const Category: React.FC<CategoryProps> = ({ title, isOpen, toggle, children }) => (
  <div className="mb-2">
    <button 
      onClick={toggle}
      className="flex items-center w-full text-xs font-semibold text-gray-500 uppercase tracking-wider py-2 px-1 hover:text-gray-300 transition-colors"
    >
      {isOpen ? <ChevronDown size={14} className="mr-1" /> : <ChevronRight size={14} className="mr-1" />}
      {title}
    </button>
    {isOpen && <div className="grid grid-cols-3 gap-2 mt-1">{children}</div>}
  </div>
);

const SidebarItem: React.FC<{ icon: React.ElementType; label: string; color: string }> = ({ icon: Icon, label, color }) => (
  <div 
    className="flex flex-col items-center justify-center p-3 rounded-lg bg-gray-900 border border-gray-800 hover:border-gray-600 hover:bg-gray-800 cursor-grab active:cursor-grabbing transition-all group"
    draggable
    onDragStart={(event) => {
      event.dataTransfer.setData('application/reactflow', label);
      event.dataTransfer.effectAllowed = 'move';
    }}
  >
    <div className={`p-2 rounded-md mb-2 ${color} bg-opacity-10 group-hover:bg-opacity-20 transition-all`}>
      <Icon size={20} className={color.replace('bg-', 'text-')} />
    </div>
    <span className="text-[10px] text-gray-400 text-center leading-tight">{label}</span>
  </div>
);

export const Sidebar: React.FC = () => {
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    triggers: true,
    actions: true,
    logic: true,
    webhooks: true,
    events: true
  });

  const toggle = (key: string) => {
    setOpenCategories(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="w-64 bg-gray-950 flex flex-col border-r border-gray-800 shrink-0">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold flex items-center gap-2 mb-4 text-white">
          <Clock className="text-blue-500" />
          ChronoFlow
        </h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full bg-gray-900 border border-gray-800 rounded-lg py-2 pl-9 pr-3 text-sm text-gray-300 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        <Category title="Triggers" isOpen={openCategories.triggers} toggle={() => toggle('triggers')}>
          <SidebarItem icon={Webhook} label="Webhook" color="text-pink-500" />
          <SidebarItem icon={Clock} label="Schedule" color="text-green-500" />
          <SidebarItem icon={FileInput} label="Form Submit" color="text-emerald-500" />
        </Category>

        <Category title="Actions" isOpen={openCategories.actions} toggle={() => toggle('actions')}>
          <SidebarItem icon={Mail} label="Email" color="text-blue-500" />
          <SidebarItem icon={Globe} label="HTTP Request" color="text-cyan-500" />
          <SidebarItem icon={Database} label="Database" color="text-yellow-500" />
          <SidebarItem icon={Slack} label="Slack" color="text-purple-500" />
        </Category>

        <Category title="Logic" isOpen={openCategories.logic} toggle={() => toggle('logic')}>
          <SidebarItem icon={GitBranch} label="If/Else" color="text-indigo-500" />
          <SidebarItem icon={Repeat} label="Loop" color="text-green-400" />
          <SidebarItem icon={Timer} label="Wait" color="text-gray-400" />
        </Category>

        <Category title="Webhooks" isOpen={openCategories.webhooks} toggle={() => toggle('webhooks')}>
          <SidebarItem icon={ArrowLeftCircle} label="Incoming" color="text-pink-600" />
          <SidebarItem icon={ArrowRightCircle} label="Outgoing" color="text-emerald-600" />
        </Category>

         <Category title="Events" isOpen={openCategories.events} toggle={() => toggle('events')}>
          <SidebarItem icon={UserPlus} label="User Sign-up" color="text-teal-500" />
          <SidebarItem icon={CreditCard} label="Payment Failed" color="text-red-500" />
        </Category>
      </div>

      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 p-2 rounded-lg bg-gray-900 border border-gray-800">
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold">JD</div>
            <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">Admin</p>
                <p className="text-xs text-gray-500 truncate">Pro Plan</p>
            </div>
        </div>
      </div>
    </div>
  );
};