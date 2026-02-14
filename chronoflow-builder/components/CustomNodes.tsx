import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { 
  Mail, 
  Database, 
  Webhook, 
  CheckCircle, 
  AlertTriangle, 
  CalendarClock, 
  GitFork, 
  LucideIcon
} from 'lucide-react';
import clsx from 'clsx';
import { NodeData } from '../types';

const iconMap: Record<string, LucideIcon> = {
  Mail,
  Database,
  Webhook,
  CheckCircle,
  CalendarClock,
  GitFork
};

// --- Base Wrapper for consistent styling ---
interface NodeWrapperProps {
  children: React.ReactNode;
  selected?: boolean;
  className?: string;
}

const NodeWrapper = ({ 
  children, 
  selected, 
  className 
}: NodeWrapperProps) => (
  <div
    className={clsx(
      "relative group transition-all duration-300",
      selected && "z-10",
      className
    )}
  >
    {/* Glow Effect when selected */}
    <div
      className={clsx(
        "absolute -inset-0.5 rounded-xl blur opacity-0 transition-opacity duration-300",
        selected ? "bg-blue-500 opacity-50" : "group-hover:opacity-20 bg-gray-600"
      )}
    />
    
    {/* Node Content */}
    <div
      className={clsx(
        "relative rounded-xl border bg-gray-900 p-4 min-w-[280px]",
        selected ? "border-blue-500 shadow-2xl shadow-blue-500/20" : "border-gray-700 hover:border-gray-600"
      )}
    >
      {children}
    </div>
  </div>
);

// --- Trigger & Action Node ---
export const StandardNode = memo((props: NodeProps<NodeData>) => {
  const { data, selected } = props;
  const Icon = data.icon ? iconMap[data.icon] : Webhook;
  const isSuccess = data.status === 'success';
  const isWarning = data.status === 'warning';
  const isError = data.status === 'error';

  return (
    <NodeWrapper selected={selected}>
      <Handle type="target" position={Position.Top} className="!bg-gray-500 !w-3 !h-3 !-top-1.5" />
      
      <div className="flex items-start gap-4">
        {/* Icon Box */}
        <div className={clsx(
          "w-12 h-12 rounded-lg flex items-center justify-center shrink-0 border",
          selected ? "bg-blue-500/20 border-blue-500/50 text-blue-400" : "bg-gray-800 border-gray-700 text-gray-400"
        )}>
          <Icon size={24} />
        </div>

        {/* Text Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-100 truncate pr-6">{data.label}</h3>
          
          {/* Status Line */}
          <div className="flex items-center gap-1.5 mt-1">
            {isSuccess && <CheckCircle size={12} className="text-green-500" />}
            {isWarning && <AlertTriangle size={12} className="text-yellow-500" />}
            
            <span className={clsx(
              "text-xs truncate",
              isSuccess ? "text-green-500" : 
              isWarning ? "text-yellow-500" : 
              isError ? "text-red-500" : "text-gray-500"
            )}>
              {data.status === 'idle' ? data.subLabel : (data.statusMessage || data.subLabel || 'Ready')}
            </span>
          </div>
        </div>

        {/* Edit Icon (Visual only) */}
        <div className="absolute top-4 right-4 text-gray-600 group-hover:text-gray-400 transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
          </svg>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-gray-500 !w-3 !h-3 !-bottom-1.5" />
    </NodeWrapper>
  );
});

// --- Decision/Logic Node ---
export const DecisionNode = memo((props: NodeProps<NodeData>) => {
  const { data, selected } = props;
  return (
    <div className="relative group w-[200px] h-[100px] flex items-center justify-center">
        {/* Diamond Shape CSS */}
        <div className={clsx(
            "absolute inset-0 bg-gray-900 border rotate-45 rounded-lg transition-all duration-300",
             selected ? "border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]" : "border-gray-600 group-hover:border-gray-500"
        )}></div>

        {/* Content (Un-rotated) */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center p-2">
            <div className="mb-1 text-blue-400">
                <GitFork size={20} />
            </div>
            <span className="text-xs font-semibold text-gray-200 leading-tight max-w-[120px]">
                {data.label}
            </span>
            <div className="absolute -top-6 right-0 text-gray-600">
                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                </svg>
            </div>
        </div>

        <Handle type="target" position={Position.Top} className="!bg-gray-500 !w-2 !h-2 !-top-[14px]" />
        
        {/* Custom handles for Yes/No paths */}
        <Handle 
            id="left" 
            type="source" 
            position={Position.Left} 
            className="!bg-gray-500 !w-2 !h-2 !-left-[14px]" 
        />
        <Handle 
            id="right" 
            type="source" 
            position={Position.Right} 
            className="!bg-gray-500 !w-2 !h-2 !-right-[14px]" 
        />
        <Handle 
            id="bottom" 
            type="source" 
            position={Position.Bottom} 
            className="!bg-gray-500 !w-2 !h-2 !-bottom-[14px]" 
        />
    </div>
  );
});