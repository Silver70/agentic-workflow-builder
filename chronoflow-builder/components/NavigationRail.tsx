import React from 'react';
import { LayoutGrid, FileText, Settings, Users, Home, Bell } from 'lucide-react';

export const NavigationRail: React.FC = () => {
  return (
    <div className="w-16 bg-gray-900 border-r border-gray-800 flex flex-col items-center py-6 gap-6 z-20">
      <div className="mb-2">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-900/20">
            CF
        </div>
      </div>

      <nav className="flex flex-col gap-4 w-full px-2">
        <NavItem icon={Home} />
        <NavItem icon={LayoutGrid} active />
        <NavItem icon={FileText} />
        <NavItem icon={Users} />
        <NavItem icon={Bell} />
      </nav>

      <div className="mt-auto flex flex-col gap-4 w-full px-2">
         <NavItem icon={Settings} />
         <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 border-2 border-gray-800"></div>
      </div>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ElementType; active?: boolean }> = ({ icon: Icon, active }) => (
  <button
    className={`w-full aspect-square flex items-center justify-center rounded-xl transition-all duration-200 group relative ${
      active
        ? 'bg-blue-600/10 text-blue-500'
        : 'text-gray-500 hover:bg-gray-800 hover:text-gray-300'
    }`}
  >
    <Icon size={20} strokeWidth={active ? 2.5 : 2} />
    {active && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full" />
    )}
  </button>
);