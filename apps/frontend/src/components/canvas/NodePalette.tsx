import { useState, type DragEvent } from "react";
import { Search, Zap, Globe, FileText, ChevronDown, ChevronRight } from "lucide-react";
import clsx from "clsx";

const NODE_CATEGORIES = [
  {
    name: "Triggers",
    nodes: [
      { type: "manual_trigger", label: "Manual Trigger", icon: Zap, color: "bg-blue-500/20 text-blue-400" },
    ],
  },
  {
    name: "Actions",
    nodes: [
      { type: "http_request", label: "HTTP Request", icon: Globe, color: "bg-orange-500/20 text-orange-400" },
      { type: "log", label: "Log", icon: FileText, color: "bg-green-500/20 text-green-400" },
    ],
  },
] as const;

function onDragStart(event: DragEvent, nodeType: string) {
  event.dataTransfer.setData("application/reactflow", nodeType);
  event.dataTransfer.effectAllowed = "move";
}

export function NodePalette() {
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const filteredCategories = NODE_CATEGORIES.map((cat) => ({
    ...cat,
    nodes: cat.nodes.filter((n) =>
      n.label.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.nodes.length > 0);

  return (
    <div className="w-64 border-r border-gray-800 bg-gray-900 shrink-0 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-gray-800">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search nodes..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {filteredCategories.map((category) => {
          const isCollapsed = collapsed[category.name];
          return (
            <div key={category.name}>
              <button
                onClick={() =>
                  setCollapsed((prev) => ({
                    ...prev,
                    [category.name]: !prev[category.name],
                  }))
                }
                className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 w-full hover:text-gray-300 transition-colors"
              >
                {isCollapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
                {category.name}
              </button>
              {!isCollapsed && (
                <div className="grid grid-cols-2 gap-2">
                  {category.nodes.map(({ type, label, icon: Icon, color }) => (
                    <div
                      key={type}
                      draggable
                      onDragStart={(e) => onDragStart(e, type)}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-gray-800 bg-gray-950 cursor-grab active:cursor-grabbing hover:border-gray-600 hover:bg-gray-900 transition-all text-center"
                    >
                      <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center", color)}>
                        <Icon size={16} />
                      </div>
                      <span className="text-[11px] text-gray-300 leading-tight">{label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
