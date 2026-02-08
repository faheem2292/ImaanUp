import React from 'react';
import { Level, Badge } from '../types';

interface ProfileProps {
  name: string;
  seed: string;
  xp: number;
  currentLevel: Level;
  nextLevel?: Level;
  progress: number;
  badges?: Badge[];
}

const Profile: React.FC<ProfileProps> = ({ name, seed, xp, currentLevel, nextLevel, progress, badges = [] }) => {
  const unlocked = badges.filter(b => b.unlocked).length;

  return (
    <div className="w-full h-full overflow-y-auto no-scrollbar px-6 pt-12 pb-32 animate-pro space-y-8">
      {/* Refined Identity Card */}
      <div className="glass p-8 rounded-[3rem] text-center relative overflow-hidden border-white/10 shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-yellow-500/20 rounded-full"></div>
        <div className="w-24 h-24 rounded-full bg-slate-950 border border-white/10 mx-auto mb-6 flex items-center justify-center p-2 shadow-[0_0_40px_rgba(255,255,255,0.02)]">
          <img src={`https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}&backgroundColor=010409&radius=50`} className="w-16 h-16 brightness-125" />
        </div>
        <h2 className="text-2xl font-bold text-white uppercase tracking-tighter mb-1">{name}</h2>
        <span className="text-[9px] font-bold text-yellow-500 uppercase tracking-[0.4em] opacity-60">Level {currentLevel.level} {currentLevel.title}</span>
        
        <div className="mt-8 space-y-3">
          <div className="flex justify-between text-[9px] font-bold text-slate-500 uppercase tracking-widest px-1">
            <span>XP Equilibrium</span>
            <span>{nextLevel ? nextLevel.minXP : 'MAX'}</span>
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-yellow-700 to-yellow-400 shadow-[0_0_10px_rgba(234,179,8,0.3)]" style={{ width: `${progress}%` }}></div>
          </div>
          <p className="text-[10px] text-slate-500 font-medium italic">Current: {xp.toLocaleString()} XP</p>
        </div>
      </div>

      {/* Honor Grid */}
      <div className="glass p-6 rounded-[2.5rem] border-white/5">
        <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-4 px-1">
          <span className="text-[11px] font-bold text-white uppercase tracking-widest">Honors</span>
          <span className="text-[10px] font-bold text-yellow-500">{unlocked} / 6</span>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {badges.map(b => (
            <div key={b.id} className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${b.unlocked ? 'glass border-white/10' : 'opacity-10 border-white/5 grayscale'}`}>
              <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-sm">
                <i className={`fas ${b.icon} ${b.unlocked ? b.color : 'text-slate-700'}`}></i>
              </div>
              <span className="text-[8px] font-bold text-white uppercase tracking-tighter text-center leading-tight">{b.title}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;