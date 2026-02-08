import React, { useState, useMemo, useEffect } from 'react';
import { Habit } from '../types';

interface SacredDeedsProps {
  habits: Habit[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, newLabel: string) => void;
  onAdd: (label: string, category: 'spiritual' | 'social' | 'personal' | 'custom') => void;
  t: (key: string) => string;
}

const CelebrationOverlay: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 overflow-hidden">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-2xl animate-in fade-in duration-700" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-yellow-500/10 rounded-full blur-[120px] animate-pulse" />
      
      <button 
        onClick={onComplete}
        className="absolute top-8 right-8 w-12 h-12 rounded-full glass border border-white/20 flex items-center justify-center text-white/60 hover:text-white active:scale-90 transition-all z-[1100]"
      >
        <i className="fas fa-times text-xl"></i>
      </button>

      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i}
            className="absolute text-yellow-500/40"
            style={{
              left: `${Math.random() * 100}%`,
              top: `-10%`,
              fontSize: `${Math.random() * 20 + 10}px`,
              animation: `fall ${Math.random() * 3 + 2}s linear forwards`,
              animationDelay: `${Math.random() * 2}s`
            }}
          >
            <i className="fas fa-check"></i>
          </div>
        ))}
      </div>

      <div className="relative flex flex-col items-center text-center space-y-6 animate-pro scale-110">
        <div className="relative group">
          <div className="absolute inset-0 bg-yellow-500 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity animate-pulse"></div>
          <div className="w-32 h-32 rounded-full glass border-2 border-yellow-500 shadow-glow-yellow flex items-center justify-center relative bg-black/40">
             <div className="flex flex-col gap-1.5 mr-4 text-emerald-400">
               <i className="fas fa-check text-xs"></i>
               <i className="fas fa-check text-xs"></i>
               <i className="fas fa-check text-xs"></i>
             </div>
             <div className="relative">
                <i className="fas fa-moon text-4xl text-yellow-500 drop-shadow-glow"></i>
                <i className="fas fa-star absolute -left-2 top-2 text-xs text-yellow-400 animate-spin-slow"></i>
             </div>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="arabic-text text-6xl text-yellow-500 drop-shadow-xl animate-bounce">مَا شَاءَ ٱللَّٰهُ</h1>
          <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.5em]">Ma Sha Allah</p>
        </div>

        <div className="glass px-8 py-4 rounded-[2rem] border-white/10 shadow-3xl bg-white/[0.01]">
          <h2 className="text-xl font-black text-white uppercase tracking-tighter">Daily Deeds Complete</h2>
          <p className="text-[9px] font-bold text-yellow-500/60 uppercase tracking-widest mt-1">Your soul is thriving today</p>
        </div>
      </div>

      <style>{`
        @keyframes fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const SacredDeeds: React.FC<SacredDeedsProps> = ({ habits, onToggle, onDelete, onEdit, onAdd, t }) => {
  const [newDeed, setNewDeed] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'spiritual' | 'social' | 'personal' | 'custom'>('all');
  
  const [showCelebration, setShowCelebration] = useState(false);
  const [hasCelebratedToday, setHasCelebratedToday] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const filteredHabits = useMemo(() => 
    activeFilter === 'all' ? habits : habits.filter(h => h.category === activeFilter)
  , [habits, activeFilter]);

  const progress = useMemo(() => {
    const done = habits.filter(h => h.completed).length;
    return habits.length > 0 ? (done / habits.length) * 100 : 0;
  }, [habits]);

  const getLanguageClass = (text: string) => {
    if (!text) return 'english-text';
    const urduRegex = /[\u067E\u0686\u0698\u06AF\u06ٹ\u06ڈ\u06ڑ\u06ں\u06ہ\u06ھ\u06ے]/;
    const arabicScriptRegex = /[\u0600-\u06FF]/;
    
    if (urduRegex.test(text)) return 'urdu-text';
    if (arabicScriptRegex.test(text)) return 'arabic-text';
    return 'english-text';
  };

  useEffect(() => {
    if (progress === 100 && !hasCelebratedToday && habits.length > 0) {
      setShowCelebration(true);
      setHasCelebratedToday(true);
      if (navigator.vibrate) navigator.vibrate([100, 50, 200]);
      
      const timer = setTimeout(() => setShowCelebration(false), 5000);
      return () => clearTimeout(timer);
    } else if (progress < 100) {
      setHasCelebratedToday(false);
    }
  }, [progress, hasCelebratedToday, habits.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newDeed.trim()) {
      onAdd(newDeed.trim(), 'custom');
      setNewDeed("");
      setIsAdding(false);
    }
  };

  const startEditing = (h: Habit) => {
    setEditingId(h.id);
    setEditValue(h.isCustom ? h.label : t(h.key) || h.label);
  };

  const saveEdit = (id: string) => {
    if (editValue.trim()) {
      onEdit(id, editValue.trim());
    }
    setEditingId(null);
  };

  const handleDeletePress = (e: React.MouseEvent | React.TouchEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    onDelete(id);
  };

  const size = 56;
  const center = size / 2;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="w-full h-full flex flex-col space-y-5 animate-pro">
      {showCelebration && <CelebrationOverlay onComplete={() => setShowCelebration(false)} />}
      
      <header className="flex justify-between items-center mb-2 px-1">
        <div>
          <h2 className="text-xl font-bold uppercase tracking-widest text-white">{t('deeds')}</h2>
          <span className="text-[9px] font-bold text-yellow-500 uppercase tracking-widest opacity-60">Personal Accountability</span>
        </div>
        
        <div className="relative w-14 h-14 flex items-center justify-center">
           <svg className="w-full h-full -rotate-90" viewBox={`0 0 ${size} ${size}`}>
             <circle cx={center} cy={center} r={radius} stroke="currentColor" strokeWidth={strokeWidth} fill="transparent" className="text-white/5" />
             <circle 
               cx={center} cy={center} r={radius} 
               stroke="currentColor" strokeWidth={strokeWidth} 
               fill="transparent" 
               strokeDasharray={circumference}
               style={{ strokeDashoffset: offset, transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
               strokeLinecap="round"
               className="text-yellow-500 shadow-glow-yellow" 
             />
           </svg>
           <div className="absolute inset-0 flex items-center justify-center">
             <span className="text-[11px] font-black text-white tracking-tighter">
               {Math.round(progress)}<span className="text-[7px] ml-0.5 opacity-40 font-bold">%</span>
             </span>
           </div>
        </div>
      </header>

      <div className="flex gap-2 overflow-x-auto no-scrollbar py-2">
        {['all', 'spiritual', 'social', 'personal', 'custom'].map(f => (
          <button 
            key={f} 
            onClick={() => setActiveFilter(f as any)}
            className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap border-2 ${activeFilter === f ? 'bg-yellow-500 border-yellow-500 text-black shadow-glow-yellow scale-105' : 'glass border-white/5 text-slate-500 hover:border-white/10'}`}
          >
            {t(f) || f}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pb-32">
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="w-full p-5 rounded-[1.8rem] glass border-dashed border-yellow-500/30 text-yellow-500 flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all hover:bg-yellow-500/5 shadow-glow-yellow active:scale-95"
        >
          <i className={`fas ${isAdding ? 'fa-times' : 'fa-plus'} text-xs`}></i>
          {isAdding ? 'Close Panel' : 'Record New Deed'}
        </button>

        {isAdding && (
          <form onSubmit={handleSubmit} className="animate-pro">
            <div className="glass p-6 rounded-[2rem] flex flex-col gap-4 border-white/10 shadow-2xl bg-white/[0.02]">
              <textarea 
                autoFocus 
                rows={3}
                className={`bg-black/40 border border-white/10 rounded-2xl p-4 text-[14px] text-white outline-none focus:border-yellow-500/50 transition-all resize-none ${getLanguageClass(newDeed)}`}
                placeholder={t('deedPlaceholder')} 
                value={newDeed} 
                onChange={e => setNewDeed(e.target.value)} 
              />
              <button type="submit" className="bg-yellow-500 py-4 rounded-2xl text-[10px] font-black text-black uppercase tracking-widest shadow-glow-yellow active:scale-95 transition-all">
                Save to Journey
              </button>
            </div>
          </form>
        )}

        {filteredHabits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 opacity-20">
            <i className="fas fa-leaf text-4xl mb-4"></i>
            <span className="text-[10px] font-bold uppercase tracking-widest">No deeds recorded here</span>
          </div>
        ) : (
          filteredHabits.map(h => {
            const labelText = h.isCustom ? h.label : t(h.key) || h.label;
            const langClass = getLanguageClass(labelText);
            
            return (
              <div key={h.id} className={`p-4 rounded-[1.8rem] flex items-start justify-between transition-all border-2 ${h.completed ? 'bg-yellow-500/10 border-yellow-500/20 shadow-inner' : 'glass border-white/5'}`}>
                <div className="flex items-start gap-4 flex-1 py-1 overflow-hidden">
                  <button 
                    onClick={() => onToggle(h.id)}
                    className={`w-11 h-11 min-w-[2.75rem] rounded-2xl flex items-center justify-center border-2 transition-all mt-1 ${h.completed ? 'bg-yellow-500 text-black border-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : 'bg-white/5 text-white/20 border-white/5 hover:bg-white/10'}`}
                  >
                    {h.completed ? <i className="fas fa-check text-sm"></i> : <i className="fas fa-leaf text-xs"></i>}
                  </button>
                  
                  <div className="text-left pr-2 flex-1 min-w-0">
                    {editingId === h.id ? (
                      <textarea 
                        autoFocus
                        rows={2}
                        className={`bg-white/5 border border-yellow-500/30 rounded-lg px-2 py-1 text-[13px] font-bold text-white w-full outline-none focus:bg-white/10 transition-all resize-none ${getLanguageClass(editValue)}`}
                        value={editValue}
                        onChange={e => setEditValue(e.target.value)}
                        onBlur={() => saveEdit(h.id)}
                        onKeyDown={e => e.key === 'Enter' && !e.shiftKey && saveEdit(h.id)}
                      />
                    ) : (
                      <span 
                        onClick={() => onToggle(h.id)}
                        className={`text-[13px] font-bold block transition-all cursor-pointer whitespace-normal break-words ${h.completed ? 'text-white/30 line-through' : 'text-white'} ${langClass}`}
                        style={{ lineHeight: langClass === 'urdu-text' ? '2.8' : langClass === 'arabic-text' ? '2.0' : '1.5' }}
                      >
                        {labelText}
                      </span>
                    )}
                    <div className="flex gap-2 mt-2 overflow-x-auto no-scrollbar">
                      <span className="px-2 py-0.5 rounded-md bg-yellow-500/10 text-[7px] font-black text-yellow-500 uppercase tracking-widest whitespace-nowrap">+{h.xp} XP</span>
                      <span className="px-2 py-0.5 rounded-md bg-white/5 text-[7px] font-black text-white/20 uppercase tracking-widest whitespace-nowrap">{h.category}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5 ml-2 mt-1">
                  <button 
                    type="button"
                    onClick={() => editingId === h.id ? saveEdit(h.id) : startEditing(h)}
                    className={`w-9 h-9 rounded-xl transition-all flex items-center justify-center border ${editingId === h.id ? 'bg-yellow-500 border-yellow-500 text-black shadow-lg scale-110' : 'bg-white/5 text-white/20 border-white/5 hover:text-yellow-500 hover:bg-yellow-500/10'}`}
                    title="Edit Deed"
                  >
                    <i className={`fas ${editingId === h.id ? 'fa-check' : 'fa-pencil-alt'} text-xs`}></i>
                  </button>

                  <button 
                    type="button"
                    onClick={(e) => handleDeletePress(e, h.id)}
                    className="w-9 h-9 rounded-xl transition-all flex items-center justify-center bg-red-500/5 text-red-500/40 border border-white/5 hover:text-red-500 hover:bg-red-500/10 active:scale-90"
                    title="Delete Deed"
                  >
                    <i className="fas fa-trash-alt text-xs"></i>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SacredDeeds;