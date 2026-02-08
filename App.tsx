import React, { useState, useEffect, useMemo, useRef } from 'react';
import { TabType, PrayerTime, Habit, TasbihSession, Muezzin, RamadanDay, RamadanSettings } from './types';
import { calculatePrayerTimes, generateRamadanCalendar } from './services/prayerService';
import { LEVELS, INITIAL_HABITS, TRANSLATIONS, TASBIH_PHRASES, MUEZZINS } from './constants';
import Scene3D from './components/Scene3D';
import Library from './components/Library';
import SacredDeeds from './components/SacredDeeds';
import SettingsView from './components/SettingsView';

const DeedsIconSvg: React.FC<{ active?: boolean; size?: number; className?: string }> = ({ active = false, size = 20, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={`${className} transition-all duration-300 ${active ? 'scale-110' : 'opacity-40'}`} fill="none">
    <g className={active ? "text-emerald-500" : "text-white"}>
      <path d="M12,25 L18,31 L30,19" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12,50 L18,56 L30,44" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12,75 L18,81 L30,69" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <path d="M80,20 A35,35 0 1,0 80,80 A30,30 0 1,1 80,20" fill={active ? "#EAB308" : "currentColor"} className={active ? "drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]" : "text-white"} />
    <path d="M50,42 L53,49 L60,50 L55,55 L56,62 L50,58 L44,62 L45,55 L40,50 L47,49 Z" fill={active ? "#FACC15" : "currentColor"} className={active ? "drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" : "text-white"} />
  </svg>
);

const TasbihIconSvg: React.FC<{ active?: boolean; size?: number; className?: string }> = ({ active = false, size = 20, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={`${className} transition-all duration-300 ${active ? 'text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)] scale-110' : 'text-white/30'}`} fill="currentColor">
    <g transform="translate(35, 15) rotate(-30)"><path d="M0,0 Q-3,-4 -2,-10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><path d="M4,0.5 Q2,-3.5 3,-9.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><path d="M8,1 Q6,-3 7,-9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></g>
    <g transform="translate(35, 33) rotate(-30)"><path d="M-4,-14 Q-5,-16 0,-16 Q5,-16 4,-14 L2,0 L-2,0 Z" /><circle cx="0" cy="4" r="2.5" /><circle cx="0" cy="10" r="4.5" /></g>
    <path d="M38,42 C80,55 95,95 65,120 C35,145 -5,115 35,70" fill="none" stroke="currentColor" strokeWidth="11" strokeDasharray="1 15" strokeLinecap="round" transform="translate(2, -2) scale(0.75)" />
  </svg>
);

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  const [location] = useState(() => {
    const saved = localStorage.getItem('imaan_loc');
    return saved ? JSON.parse(saved) : { lat: 31.5204, lng: 74.3587 }; 
  });

  const [selectedMuezzin, setSelectedMuezzin] = useState<Muezzin>(() => {
    const saved = localStorage.getItem('imaan_muezzin');
    return MUEZZINS.find(m => m.id === saved) || MUEZZINS[0];
  });

  const [prayers, setPrayers] = useState<PrayerTime[]>(() => {
    const saved = localStorage.getItem('imaan_prayers_v5');
    return saved ? JSON.parse(saved) : calculatePrayerTimes(location, new Date());
  });
  
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('imaan_habits_v3');
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });
  
  const [xp, setXp] = useState(() => Number(localStorage.getItem('imaan_xp_v3')) || 0);
  const [totalTasbih, setTotalTasbih] = useState(() => Number(localStorage.getItem('imaan_total_tasbih')) || 0);
  const [tasbih, setTasbih] = useState<TasbihSession>(() => {
    const saved = localStorage.getItem('imaan_tasbih_session_v4');
    return saved ? JSON.parse(saved) : { count: 0, target: 33, phrase: TASBIH_PHRASES[0].phrase, history: {}, soundEnabled: true, vibrationIntensity: 'soft', autoNext: false };
  });

  const [currentTime, setCurrentTime] = useState(new Date());
  const [timeRemaining, setTimeRemaining] = useState("00:00:00");

  const t = (key: string) => TRANSLATIONS['ENGLISH']?.[key] || key;

  // Persistence
  useEffect(() => {
    localStorage.setItem('imaan_habits_v3', JSON.stringify(habits));
    localStorage.setItem('imaan_xp_v3', xp.toString());
    localStorage.setItem('imaan_prayers_v5', JSON.stringify(prayers));
    localStorage.setItem('imaan_muezzin', selectedMuezzin.id);
    localStorage.setItem('imaan_tasbih_session_v4', JSON.stringify(tasbih));
    localStorage.setItem('imaan_total_tasbih', totalTasbih.toString());
  }, [habits, xp, prayers, selectedMuezzin, tasbih, totalTasbih]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const upcomingPrayer = useMemo(() => {
    const now = currentTime;
    return prayers.find(p => {
      const pTime = new Date();
      const [time, period] = p.time.split(' ');
      let [h, m] = time.split(':').map(Number);
      if (period === 'PM' && h < 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;
      pTime.setHours(h, m, 0, 0);
      return pTime > now;
    }) || prayers[0];
  }, [prayers, currentTime]);

  useEffect(() => {
    const target = new Date();
    const [time, period] = upcomingPrayer.time.split(' ');
    let [h, m] = time.split(':').map(Number);
    if (period === 'PM' && h < 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    target.setHours(h, m, 0, 0);
    if (target < currentTime) target.setDate(target.getDate() + 1);
    const diff = target.getTime() - currentTime.getTime();
    const hrs = Math.floor(diff / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    setTimeRemaining(`${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
  }, [currentTime, upcomingPrayer]);

  // Tasbih Logic
  const currentTasbihInfo = useMemo(() => 
    TASBIH_PHRASES.find(p => p.phrase === tasbih.phrase) || TASBIH_PHRASES[0]
  , [tasbih.phrase]);

  const handleTasbihIncrement = () => {
    setTasbih(prev => ({ 
      ...prev, 
      count: prev.count + 1, 
      history: { ...prev.history, [prev.phrase]: (prev.history[prev.phrase] || 0) + 1 } 
    }));
    setTotalTasbih(prev => prev + 1);
    if (navigator.vibrate) navigator.vibrate(12);
  };

  const handlePhraseChange = (phrase: string) => setTasbih(prev => ({ ...prev, phrase, count: 0 }));
  const handleResetTasbih = () => setTasbih(prev => ({ ...prev, count: 0 }));
  
  const handleResetDhikrTotal = () => {
    if (confirm(`Reset ALL-TIME total for ${currentTasbihInfo.phrase}?`)) {
      setTasbih(prev => {
        const newHistory = { ...prev.history };
        const subtracted = newHistory[prev.phrase] || 0;
        newHistory[prev.phrase] = 0;
        setTotalTasbih(curr => Math.max(0, curr - subtracted));
        return { ...prev, count: 0, history: newHistory };
      });
    }
  };

  const handleTargetChange = (target: number) => setTasbih(prev => ({ ...prev, target }));

  const handleQazaToggle = (id: string) => {
    setPrayers(prev => prev.map(p => p.id === id ? { ...p, qazaCount: p.qazaCount + 1, completed: false } : p));
  };

  const toggleHabit = (id: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id === id) {
        const nextStatus = !h.completed;
        setXp(curr => nextStatus ? curr + h.xp : Math.max(0, curr - h.xp));
        return { ...h, completed: nextStatus };
      }
      return h;
    }));
  };

  return (
    <div className="relative h-screen w-full flex flex-col bg-transparent text-white/90 font-medium overflow-hidden">
      <Scene3D />
      
      <main className="flex-1 overflow-y-auto no-scrollbar pb-32 z-40 relative">
        {activeTab === 'home' && (
          <div className="animate-pro px-5 pt-12 space-y-6">
            <header className="flex justify-between items-center px-1">
               <button onClick={() => setIsDrawerOpen(true)} className="w-12 h-12 glass-3d-premium rounded-2xl flex items-center justify-center text-white/40 active:scale-90 transition-all">
                  <i className="fas fa-bars-staggered"></i>
               </button>
            </header>

            <div className="grid grid-cols-2 gap-4">
              <div className="glass-3d-premium p-6 rounded-[2.5rem] flex flex-col justify-between h-48 active:scale-[0.98] transition-all">
                <div>
                  <h3 className="text-[9px] font-black text-white/30 uppercase tracking-[0.4em] mb-3">Next Prayer</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black tracking-tighter text-white drop-shadow-2xl">{upcomingPrayer.time.split(' ')[0]}</span>
                  </div>
                  <span className="text-[11px] font-black text-yellow-500 uppercase tracking-[0.2em]">{upcomingPrayer.name}</span>
                </div>
                <div className="border-t border-white/5 pt-3">
                  <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.4em] block mb-1">Time Left</span>
                  <span className="text-[13px] font-bold font-mono text-white/80">{timeRemaining}</span>
                </div>
              </div>

              <div className="glass-3d-premium p-6 rounded-[2.5rem] flex flex-col items-center text-center justify-between h-48 active:scale-[0.98] transition-all">
                <div className="w-full text-left">
                  <h3 className="text-[9px] font-black text-white/30 uppercase tracking-[0.4em]">Reciter</h3>
                </div>
                <div className="relative">
                   <div className="absolute inset-0 rounded-full bg-yellow-500/20 blur-2xl"></div>
                   <img src={selectedMuezzin.img} className="w-14 h-14 rounded-full border-2 border-yellow-500/40 object-cover relative z-10 shadow-3xl" alt="R" />
                </div>
                <span className="text-[9px] font-black text-white/80 block truncate w-full uppercase mt-1">{selectedMuezzin.name}</span>
                <button onClick={() => setActiveTab('settings')} className="w-full bg-[#EAB308] py-2 rounded-2xl text-[9px] font-black text-black uppercase tracking-widest shadow-glow-yellow active:scale-95 transition-all">Setup</button>
              </div>
            </div>

            <div className="space-y-4 pb-6">
              {prayers.map(p => (
                <div key={p.id} className="glass-3d-premium p-5 rounded-[2.2rem] flex items-center justify-between group transition-all">
                  <div className="flex items-center gap-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${p.completed ? 'bg-yellow-500 text-black shadow-glow-yellow' : 'bg-white/5 text-white/20 border border-white/5'}`}>
                      <i className={`fas ${p.id === 'maghrib' || p.id === 'isha' ? 'fa-moon' : 'fa-sun'} text-lg`}></i>
                    </div>
                    <div className="text-left">
                      <span className={`text-[12px] font-black uppercase tracking-[0.1em] ${p.completed ? 'text-yellow-500' : 'text-white/80'}`}>{p.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] font-bold block text-white/30 tracking-widest">{p.time}</span>
                        {p.qazaCount > 0 && <span className="px-2 py-0.5 rounded-lg bg-red-500/10 border border-red-500/20 text-[7px] font-black text-red-500 uppercase tracking-widest">Qaza: {p.qazaCount}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleQazaToggle(p.id)} className="w-9 h-9 rounded-xl glass-3d-premium flex items-center justify-center text-[10px] font-black text-white/20 hover:text-red-500 active:scale-90 transition-all">Q</button>
                    <button onClick={() => setPrayers(prev => prev.map(pr => pr.id === p.id ? { ...pr, completed: !pr.completed } : pr))} className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${p.completed ? 'bg-yellow-500 text-black' : 'glass-3d-premium text-white/20'}`}><i className="fas fa-check text-[10px]"></i></button>
                    <button onClick={() => setPrayers(prev => prev.map(pr => pr.id === p.id ? { ...pr, alarmEnabled: !pr.alarmEnabled } : pr))} className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${p.alarmEnabled ? 'bg-white/10 text-white/60' : 'glass-3d-premium text-white/20'}`}><i className="fas fa-bell text-[10px]"></i></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tasbih' && (
          <div className="h-full flex flex-col pt-12 px-6 pb-20 animate-pro overflow-hidden">
            {/* 1. Selected Dhikr Selector Carousel */}
            <div className="flex overflow-x-auto no-scrollbar gap-3 mb-8 shrink-0 py-2">
              {TASBIH_PHRASES.map(tp => (
                <button 
                  key={tp.phrase} 
                  onClick={() => handlePhraseChange(tp.phrase)}
                  className={`px-6 py-4 rounded-2xl whitespace-nowrap transition-all border ${tasbih.phrase === tp.phrase ? 'bg-yellow-500 text-black border-yellow-400 shadow-glow-yellow' : 'glass-3d-premium border-white/5 text-white/30'}`}
                >
                  <span className="text-[14px] arabic-text leading-none">{tp.arabic}</span>
                </button>
              ))}
            </div>

            {/* 2. Clear Vertical Hierarchy: Dhikr -> Stats -> Counter -> Targets -> Reset */}
            <div className="flex-1 flex flex-col items-center justify-between min-h-0 space-y-4">
              {/* Header Info: Dhikr & Per-Dhikr Total */}
              <div className="text-center space-y-2 shrink-0">
                <h2 className="arabic-text text-4xl text-white drop-shadow-xl">{currentTasbihInfo.arabic}</h2>
                <p className="text-[9px] font-black text-yellow-500 uppercase tracking-[0.3em] opacity-80">{currentTasbihInfo.translation}</p>
                
                <div className="pt-2 flex flex-col items-center">
                  <span className="text-[8px] font-black text-white/10 uppercase tracking-[0.4em] block mb-1">Dhikr Total (All Time)</span>
                  <span className="text-[16px] font-black text-white shadow-sm">{(tasbih.history[tasbih.phrase] || 0).toLocaleString()}</span>
                </div>
              </div>

              {/* Central Large Counter Circle */}
              <div className="relative group shrink-0 py-2">
                <div className="absolute inset-0 rounded-full bg-yellow-500/10 blur-[80px] opacity-20 transition-opacity"></div>
                <button 
                  onClick={handleTasbihIncrement}
                  className="w-56 h-56 rounded-full glass-3d-premium flex flex-col items-center justify-center active:scale-95 transition-all shadow-2xl relative z-10 border-white/10 bg-white/[0.02]"
                >
                  <span className="text-7xl font-black text-white tracking-tighter drop-shadow-lg">{tasbih.count}</span>
                  <div className="mt-2 text-yellow-500/40 text-[9px] font-black uppercase tracking-widest">
                    Goal: {tasbih.target === Infinity ? '∞' : tasbih.target}
                  </div>
                </button>
              </div>

              {/* Targets and Reset Footer */}
              <div className="w-full space-y-6 pb-2">
                <div className="grid grid-cols-4 gap-2.5">
                  {[33, 100, 1000, Infinity].map(t => (
                    <button 
                      key={t.toString()} 
                      onClick={() => handleTargetChange(t)}
                      className={`py-4 rounded-2xl transition-all border font-black text-[11px] ${tasbih.target === t ? 'bg-yellow-500 border-yellow-400 text-black shadow-glow-yellow' : 'glass-3d-premium border-white/5 text-white/30'}`}
                    >
                      {t === Infinity ? '∞' : t}
                    </button>
                  ))}
                </div>
                
                <div className="flex justify-center gap-4">
                  <button onClick={handleResetTasbih} className="flex-1 h-14 rounded-2xl glass-3d-premium flex items-center justify-center gap-2 text-white/30 hover:text-yellow-500 active:scale-90 transition-all border-white/5">
                    <i className="fas fa-rotate-left text-sm"></i>
                    <span className="text-[9px] font-black uppercase tracking-widest">Reset Session</span>
                  </button>
                  <button onClick={handleResetDhikrTotal} className="flex-1 h-14 rounded-2xl glass-3d-premium flex items-center justify-center gap-2 text-white/30 hover:text-red-500 active:scale-90 transition-all border-white/5">
                    <i className="fas fa-trash-can text-sm"></i>
                    <span className="text-[9px] font-black uppercase tracking-widest">Clear Total</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'routine' && <div className="pt-12 px-6"><SacredDeeds habits={habits} onToggle={toggleHabit} onDelete={(id)=>setHabits(p=>p.filter(h=>h.id!==id))} onEdit={(id,l)=>setHabits(p=>p.map(h=>h.id===id?{...h,label:l}:h))} onAdd={(l,c)=>setHabits(p=>[...p,{id:Date.now().toString(),key:`c_${Date.now()}`,label:l,xp:25,completed:false,isCustom:true,category:c}])} t={t} /></div>}
        {activeTab === 'library' && <div className="pt-12 px-5"><Library /></div>}
        {activeTab === 'settings' && <div className="pt-12 px-6"><SettingsView muezzin={selectedMuezzin} setMuezzin={setSelectedMuezzin} tasbihCount={totalTasbih} habitsCompleted={habits.filter(h => h.completed).length} /></div>}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 p-4 z-[140] bg-black/40 backdrop-blur-3xl">
        <div className="max-w-md mx-auto h-16 flex justify-around items-center glass-3d-premium rounded-[2rem] border-white/10 shadow-2xl bg-black/80">
          <NavButton customIcon={<DeedsIconSvg active={activeTab === 'routine'} size={24} />} active={activeTab === 'routine'} onClick={() => setActiveTab('routine')} label="Deeds" />
          <NavButton customIcon={<TasbihIconSvg active={activeTab === 'tasbih'} size={26} />} active={activeTab === 'tasbih'} onClick={() => setActiveTab('tasbih')} label="Tasbih" />
          <button onClick={() => setActiveTab('home')} className={`relative -top-5 w-16 h-16 rounded-full flex items-center justify-center transition-all ${activeTab === 'home' ? 'bg-[#EAB308] text-black shadow-glow-yellow scale-110 shadow-2xl' : 'bg-[#010409] text-white/30 border border-white/10'}`}><i className="fas fa-house text-xl"></i></button>
          <NavButton icon="fa-book-open" active={activeTab === 'library'} onClick={() => setActiveTab('library')} label="Quran" />
          <NavButton icon="fa-cog" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} label="Settings" />
        </div>
      </nav>

      {isDrawerOpen && (
        <>
          <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)} />
          <div className="fixed top-0 left-0 bottom-0 w-72 bg-[#010409] z-[250] border-r border-white/10 p-8 space-y-8 animate-in slide-in-from-left duration-300">
             <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-2xl bg-yellow-500 flex items-center justify-center text-black shadow-glow-yellow"><i className="fas fa-bars"></i></div>
               <span className="text-xl font-black uppercase tracking-tighter">Menu</span>
             </div>
             <div className="space-y-2">
                <button onClick={() => { setActiveTab('home'); setIsDrawerOpen(false); }} className={`w-full flex items-center gap-4 p-4 rounded-2xl ${activeTab === 'home' ? 'bg-yellow-500/10 text-yellow-500' : 'text-white/40 hover:bg-white/5'}`}>
                   <i className="fas fa-home w-5 text-sm"></i>
                   <span className="text-[11px] font-black uppercase tracking-widest">Dashboard</span>
                </button>
             </div>
          </div>
        </>
      )}
    </div>
  );
};

const NavButton: React.FC<{ icon?: string; customIcon?: React.ReactNode; active: boolean; onClick: () => void; label: string }> = ({ icon, customIcon, active, onClick, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center gap-1 transition-all ${active ? 'text-[#EAB308]' : 'text-white/20'}`}>
    {customIcon ? customIcon : <i className={`fas ${icon} text-lg`}></i>}
    <span className="text-[7px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
