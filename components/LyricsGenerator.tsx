import React, { useState } from 'react';
import { generateLyrics } from '../services/geminiService';
import { Wand2, Music, Loader2 } from 'lucide-react';

const LyricsGenerator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [mood, setMood] = useState('Upbeat');
  const [lyrics, setLyrics] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    const result = await generateLyrics(topic, mood);
    setLyrics(result);
    setLoading(false);
  };

  return (
    <div className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <Music className="w-5 h-5 text-pink-400" />
        <h2 className="text-xl font-bold text-white">AI Songwriter</h2>
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Song Topic</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Flying in space, Broken heart"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Vibe / Mood</label>
          <select
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
          >
            <option value="Upbeat">Upbeat / Pop</option>
            <option value="Melancholy">Melancholy / Sad</option>
            <option value="Aggressive">Aggressive / Rap</option>
            <option value="Dreamy">Dreamy / Lo-fi</option>
            <option value="Robotic">Robotic / Techno</option>
          </select>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !topic}
          className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
          Generate Lyrics
        </button>
      </div>

      <div className="flex-1 bg-slate-900 rounded-xl p-4 overflow-y-auto border border-slate-700">
        {lyrics.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm text-center italic">
            "Enter a topic and generate lyrics <br/>to start your hit song."
          </div>
        ) : (
          <div className="space-y-2">
            {lyrics.map((line, idx) => (
              <p key={idx} className="text-slate-200 text-lg leading-relaxed font-medium">
                {line}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LyricsGenerator;
