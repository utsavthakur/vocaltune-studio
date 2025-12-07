import React from 'react';
import { AudioEffects } from '../types';
import { Settings, Mic2, Zap, Radio, Waves } from 'lucide-react';

interface EffectControlsProps {
  effects: AudioEffects;
  setEffects: React.Dispatch<React.SetStateAction<AudioEffects>>;
}

const EffectControls: React.FC<EffectControlsProps> = ({ effects, setEffects }) => {
  
  const handleChange = (key: keyof AudioEffects, value: number | boolean) => {
    setEffects(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700">
      <div className="flex items-center gap-2 mb-6">
        <Settings className="w-5 h-5 text-purple-400" />
        <h2 className="text-xl font-bold text-white">Effect Rack</h2>
      </div>

      <div className="space-y-6">
        {/* Pitch / Tune */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
              <Mic2 className="w-4 h-4 text-pink-400" />
              Pitch / Tune
            </label>
            <span className="text-xs text-slate-400">{effects.pitch} cents</span>
          </div>
          <input
            type="range"
            min="-1200"
            max="1200"
            step="100"
            value={effects.pitch}
            onChange={(e) => handleChange('pitch', Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>Low</span>
            <span>Normal</span>
            <span>High</span>
          </div>
        </div>

        {/* Reverb */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
              <Waves className="w-4 h-4 text-blue-400" />
              Space (Reverb)
            </label>
            <span className="text-xs text-slate-400">{Math.round(effects.reverb * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={effects.reverb}
            onChange={(e) => handleChange('reverb', Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Delay */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
              <Radio className="w-4 h-4 text-green-400" />
              Echo (Delay)
            </label>
            <span className="text-xs text-slate-400">{Math.round(effects.delay * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="0.8"
            step="0.05"
            value={effects.delay}
            onChange={(e) => handleChange('delay', Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-green-500"
          />
        </div>

        {/* Distortion */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
              <Zap className="w-4 h-4 text-yellow-400" />
              Crunch (Distortion)
            </label>
            <span className="text-xs text-slate-400">{effects.distortion}</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            value={effects.distortion}
            onChange={(e) => handleChange('distortion', Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
          />
        </div>

        {/* Robotic Toggle */}
        <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-700">
          <span className="text-sm font-medium text-slate-300">Robotic Voice</span>
          <button
            onClick={() => handleChange('robotic', !effects.robotic)}
            className={`w-12 h-6 rounded-full transition-colors duration-200 ease-in-out relative ${
              effects.robotic ? 'bg-purple-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ${
                effects.robotic ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default EffectControls;
