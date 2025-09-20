
import React from 'react';
import type { ModelConfig } from '../types';
import { MODEL_NAME } from '../constants';

interface ConfigPanelProps {
  config: ModelConfig;
  setConfig: React.Dispatch<React.SetStateAction<ModelConfig>>;
}

const Slider: React.FC<{
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ label, value, min, max, step, onChange}) => (
    <div>
        <div className="flex justify-between items-center mb-1">
            <label className="text-sm font-medium text-gray-300">{label}</label>
            <span className="text-sm text-gray-400 bg-gray-700 px-2 py-0.5 rounded">{value}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={onChange}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer range-sm accent-purple-500"
        />
    </div>
)

const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, setConfig }) => {
  const handleConfigChange = <K extends keyof ModelConfig,>(key: K, value: ModelConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <aside className="w-80 bg-[#242526] p-4 border-l border-gray-700 flex flex-col space-y-6 overflow-y-auto">
      <h2 className="text-lg font-semibold text-gray-100">Configuration</h2>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Model</label>
        <div className="bg-gray-700 text-gray-200 text-sm rounded-md p-2 w-full">
          {MODEL_NAME}
        </div>
      </div>
      
      <div>
        <label htmlFor="systemInstruction" className="block text-sm font-medium text-gray-300 mb-2">System Instruction</label>
        <textarea
          id="systemInstruction"
          rows={5}
          className="w-full bg-gray-700 text-gray-200 text-sm rounded-md p-2 border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
          value={config.systemInstruction}
          onChange={(e) => handleConfigChange('systemInstruction', e.target.value)}
          placeholder="e.g., You are a helpful assistant."
        />
      </div>

      <Slider
        label="Temperature"
        value={config.temperature}
        min={0}
        max={1}
        step={0.05}
        onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
      />

      <Slider
        label="Top-P"
        value={config.topP}
        min={0}
        max={1}
        step={0.05}
        onChange={(e) => handleConfigChange('topP', parseFloat(e.target.value))}
      />
      
      <div>
        <label htmlFor="topK" className="block text-sm font-medium text-gray-300 mb-2">Top-K</label>
        <input
          type="number"
          id="topK"
          className="w-full bg-gray-700 text-gray-200 text-sm rounded-md p-2 border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
          value={config.topK}
          onChange={(e) => handleConfigChange('topK', parseInt(e.target.value, 10) || 1)}
          min="1"
        />
      </div>
    </aside>
  );
};

export default ConfigPanel;
