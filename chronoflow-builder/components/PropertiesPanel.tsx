import React from 'react';
import { NodeData } from '../types';
import { Save, X, ToggleRight, Lock } from 'lucide-react';

interface PropertiesPanelProps {
  selectedNodeData: NodeData | null;
  onUpdateData: (data: Partial<NodeData>) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedNodeData,
  onUpdateData,
}) => {
  if (!selectedNodeData) {
    return (
      <div className="w-[400px] bg-gray-950 border-l border-gray-800 p-8 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-gray-900 border-2 border-dashed border-gray-700 flex items-center justify-center mb-4">
          <span className="text-2xl text-gray-700">?</span>
        </div>
        <h3 className="text-gray-400 font-medium">No Block Selected</h3>
        <p className="text-gray-600 text-sm mt-2">Click on a block in the canvas to configure its properties.</p>
      </div>
    );
  }

  const config = selectedNodeData.config || {};

  return (
    <div className="w-[400px] bg-gray-950 border-l border-gray-800 flex flex-col h-full shrink-0">
      {/* Header */}
      <div className="p-6 border-b border-gray-800 flex justify-between items-start">
        <div>
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Selected Block</span>
          <h2 className="text-xl font-semibold text-white mt-1">{selectedNodeData.label}</h2>
        </div>
        
        <div className="flex gap-2">
           <button className="px-3 py-1.5 text-xs font-medium text-gray-300 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors border border-gray-700">
            Save Draft
          </button>
          <button className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow-lg shadow-blue-900/20">
            Publish
          </button>
        </div>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
        
        {/* Enable Block Toggle */}
        <div className="flex items-center justify-between p-3 bg-gray-900 rounded-lg border border-gray-800">
          <span className="text-sm font-medium text-gray-300">Enable Block</span>
          <button 
            onClick={() => onUpdateData({ config: { ...config, enabled: !config.enabled } })}
            className={`transition-colors ${config.enabled ? 'text-blue-500' : 'text-gray-600'}`}
          >
             <ToggleRight size={32} className={`transition-transform ${!config.enabled && 'rotate-180'}`} />
          </button>
        </div>

        {/* Inputs */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-500">Recipient Email</label>
            <input
              type="email"
              value={config.recipient || ''}
              onChange={(e) => onUpdateData({ config: { ...config, recipient: e.target.value } })}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder-gray-600"
              placeholder="name@example.com"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-500">Subject Line</label>
            <input
              type="text"
              value={config.subject || ''}
              onChange={(e) => onUpdateData({ config: { ...config, subject: e.target.value } })}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder-gray-600"
              placeholder="Enter subject..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-500">Email Body (HTML)</label>
            <div className="relative">
              <textarea
                value={config.body || ''}
                onChange={(e) => onUpdateData({ config: { ...config, body: e.target.value } })}
                rows={4}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm text-gray-300 font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
                placeholder="<div>Hello...</div>"
              />
              <span className="absolute bottom-2 right-3 text-[10px] text-gray-600">HTML Supported</span>
            </div>
            <p className="text-xs text-gray-600">Email Body in tenica at homercass.com</p>
          </div>
        </div>

        {/* Encryption Toggle */}
        <div className="flex items-center gap-3">
          <div className={`w-5 h-5 rounded border flex items-center justify-center cursor-pointer transition-colors ${config.isEncrypted ? 'bg-blue-600 border-blue-600' : 'border-gray-600 hover:border-gray-500'}`}
               onClick={() => onUpdateData({ config: { ...config, isEncrypted: !config.isEncrypted } })}>
            {config.isEncrypted && <Save size={12} className="text-white" />}
          </div>
          <span className="text-sm text-gray-300 select-none cursor-pointer" onClick={() => onUpdateData({ config: { ...config, isEncrypted: !config.isEncrypted } })}>
            Encrypt Sensitive Data
          </span>
          {config.isEncrypted && <Lock size={14} className="text-blue-500 ml-auto" />}
        </div>

        {/* JSON Editor */}
        <div className="space-y-2 pt-4 border-t border-gray-800">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-gray-500">JSON Payload Editor</label>
            <button className="text-[10px] text-blue-500 hover:underline">Format</button>
          </div>
          <div className="bg-gray-900 rounded-lg border border-gray-700 p-0 overflow-hidden font-mono text-xs">
            <div className="flex">
               {/* Line Numbers */}
               <div className="bg-gray-800/50 p-3 text-right text-gray-600 border-r border-gray-800 select-none flex flex-col gap-[2px]">
                 {Array.from({ length: 11 }).map((_, i) => (
                    <span key={i} className="h-4 leading-4">{i + 1}</span>
                 ))}
               </div>
               {/* Code Area (Simple Textarea for demo, syntax highlighting is simulated via styling) */}
               <textarea 
                  className="w-full bg-transparent border-0 text-green-400 p-3 h-[200px] focus:ring-0 leading-relaxed outline-none resize-none"
                  value={config.jsonPayload || ''}
                  onChange={(e) => onUpdateData({ config: { ...config, jsonPayload: e.target.value } })}
                  spellCheck={false}
               />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-6 border-t border-gray-800 flex gap-3">
        <button className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-900/20">
          Save Changes
        </button>
        <button className="flex-1 bg-transparent border border-gray-700 hover:bg-gray-800 text-gray-300 py-2.5 rounded-lg text-sm font-medium transition-colors">
          Cancel
        </button>
      </div>
    </div>
  );
};