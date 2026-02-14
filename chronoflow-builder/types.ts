import { LucideIcon } from 'lucide-react';

export type NodeType = 'trigger' | 'action' | 'logic' | 'webhook' | 'event';

export interface NodeData {
  label: string;
  subLabel?: string;
  icon?: string; // Icon name as string to map to Lucide icons
  status?: 'success' | 'warning' | 'error' | 'idle';
  statusMessage?: string;
  
  // Specific fields for different node types (mock data)
  config?: {
    enabled?: boolean;
    recipient?: string;
    subject?: string;
    body?: string;
    isEncrypted?: boolean;
    jsonPayload?: string;
  };
}

export interface SidebarItem {
  type: NodeType;
  label: string;
  icon: LucideIcon;
}

export interface SidebarCategory {
  title: string;
  items: SidebarItem[];
}
