
import React, { useState } from 'react';
import { Muezzin } from '../types';
import { MUEZZINS } from '../constants';

interface SettingsViewProps {
  muezzin: Muezzin;
  setMuezzin: (m: Muezzin) => void;
  tasbihCount: number;
  habitsCompleted: number;
}

const SettingsView: React.FC<SettingsViewProps> = ({ 
  muezzin, setMuezzin, tasbihCount, habitsCompleted
}) => {
  const [wisdomEnabled, setWisdomEnabled] = useState(() => localStorage.getItem('imaan_wisdom') !== 'false');

  const toggleWisdom = () => {
    const next = !wisdomEnabled;
    setWisdomEnabled(next);
    localStorage.setItem('imaan_wisdom', next.toString());
  };

  return (
    <div className="w-full h-full pb-32 animate-pro max-w-md mx-auto px-1">
      <header className="mb-8 px-2">
        <h1 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
          <span className="w-1.5 h-8 bg-yellow-500 rounded-full shadow-glow-yellow"></span>
          Settings
        </h1>
        <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em] mt-2 ml-4">Optimize your spiritual flow</p>
      </header>

      <div className="space-y-6">
        {/* NEW FEATURE: Barakah Analytics & Wisdom */}
        <section className="glass rounded-[2.5rem] p-6 border-white/5 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <i className="fas fa-chart-line text-yellow-500 text-sm"></i>
            <h2 className="text-[11px] font-black text-white/60 uppercase tracking-widest">Insights & Wisdom</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                <span className="text-[7px] font-black text-white/20 uppercase tracking-widest block mb-1">Total Tasbih</span>
                <span className="text-xl font-black text-yellow-500">{tasbihCount.toLocaleString()}</span>
             </div>
             <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                <span className="text-[7px] font-black text-white/20 uppercase tracking-widest block mb-1">Deeds Done</span>
                <span className="text-xl font-black text-emerald-500">{habitsCompleted}</span>
             </div>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between p-5 glass border-white/5 rounded-[2rem] hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={toggleWisdom}>
              <div className="text-left">
                <span className="text-[12px] font-black text-white block">Daily Inspiration</span>
                <span className="text-[8px] font-bold text-white/20 uppercase tracking-widest mt-1">AI-Powered Soul Reflections</span>
              </div>
              <div className={`w-12 h-6 rounded-full relative transition-all duration-300 ${wisdomEnabled ? 'bg-yellow-500 shadow-glow-yellow' : 'bg-white/10'}`}>
                 <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${wisdomEnabled ? 'left-7' : 'left-1'}`}></div>
              </div>
            </div>
          </div>
        </section>

        {/* Prayer & Adhan Section */}
        <section className="glass rounded-[2.5rem] p-6 border-white/5 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <i className="fas fa-mosque text-yellow-500 text-sm"></i>
            <h2 className="text-[11px] font-black text-white/60 uppercase tracking-widest">Prayer Reciters</h2>
          </div>
          
          <div className="grid grid-cols-1 gap-2.5">
            {MUEZZINS.map(m => (
              <button 
                key={m.id} 
                onClick={() => setMuezzin(m)} 
                className={`relative p-4 rounded-[1.8rem] border flex items-center justify-between transition-all group ${muezzin.id === m.id ? 'bg-yellow-500/10 border-yellow-500/40 shadow-glow-yellow' : 'glass border-white/5 hover:border-white/20'}`}
              >
                <div className="flex items-center gap-4">
                  <img src={m.img} className="w-12 h-12 rounded-2xl object-cover border border-white/10 shadow-lg" alt={m.name} />
                  <div className="text-left">
                    <span className={`text-[13px] font-black block ${muezzin.id === m.id ? 'text-white' : 'text-white/60'}`}>{m.name}</span>
                    <span className="text-[8px] font-bold text-yellow-500/60 uppercase tracking-widest">{m.sub}</span>
                  </div>
                </div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${muezzin.id === m.id ? 'bg-yellow-500 text-black' : 'bg-white/5 text-white/10'}`}>
                  <i className={`fas ${muezzin.id === m.id ? 'fa-volume-up' : 'fa-play'} text-[10px]`}></i>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Quran Visuals Placeholder - Keep simplified */}
        <section className="glass rounded-[2.5rem] p-6 border-white/5">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <i className="fas fa-book-open text-yellow-500 text-sm"></i>
                <h2 className="text-[11px] font-black text-white/60 uppercase tracking-widest">Quran Visuals</h2>
              </div>
              <span className="text-[8px] font-bold text-white/20 uppercase">Controlled in Library</span>
           </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsView;
