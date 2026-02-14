import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Settings } from "lucide-react";
import clsx from "clsx";

export function NavigationRail() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = pathname === "/";

  return (
    <div className="w-16 bg-gray-900 border-r border-gray-800 flex flex-col items-center py-6 gap-6 shrink-0 z-20">
      {/* Logo */}
      <div className="mb-2">
        <Link to="/">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-900/20">
            AF
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-4 w-full px-2">
        <NavItem icon={Home} href="/" active={isHome} />
      </nav>

      {/* Bottom section */}
      <div className="mt-auto flex flex-col gap-4 w-full px-2 items-center">
        <NavItem icon={Settings} href="/" active={false} />
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 border-2 border-gray-800" />
      </div>
    </div>
  );
}

function NavItem({
  icon: Icon,
  href,
  active,
}: {
  icon: React.ElementType;
  href: string;
  active: boolean;
}) {
  return (
    <Link
      to={href}
      className={clsx(
        "w-full aspect-square flex items-center justify-center rounded-xl transition-all duration-200 relative",
        active
          ? "bg-blue-600/10 text-blue-500"
          : "text-gray-500 hover:bg-gray-800 hover:text-gray-300"
      )}
    >
      <Icon size={20} strokeWidth={active ? 2.5 : 2} />
      {active && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full" />
      )}
    </Link>
  );
}
