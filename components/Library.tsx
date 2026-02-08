import React, { useState, useEffect, useMemo, useRef } from 'react';
import { QURAN_SURAH_LIST, QURAN_JUZ_LIST } from '../constants';
import { Surah, Verse, Juz } from '../types';
import { explainVerse as explainVerseService } from '../services/geminiService';

const TRANSLATION_SOURCES = {
  "Arabic": { id: 0, name: "Indopak Script", lang: "ar", sample: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ" }, 
  "English": { id: 20, name: "Sahih International", lang: "en", sample: "All praise is due to Allah, Lord of the worlds." },
  "Urdu": { id: 158, name: "F. M. Jalandhari", lang: "ur", sample: "تمام تعریفیں اللہ ہی کے لیے ہیں جو تمام جہانوں کا رب ہے۔" },
  "Hindi": { id: 122, name: "Hindi Translation", lang: "hi", sample: "सब प्रशंसा अल्लाह के लिए है، जो सारे संसार का رب ہے۔" },
  "Bangla": { id: 161, name: "Taisirul Quran", lang: "bn", sample: "যাবতীয় प्रशंसा আল্লাহর, যিনি সকল সৃষ্টির পালনকর্তা।" }
};

const RECITERS = [
  { id: 7, name: "Mishary Rashid Al-Afasy", sub: "Arabic", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRd4PUeEEoo6gzWzs9emo99epT0GvteeLacCw&s" },
  { id: 1, name: "Qari Abdul Basit", sub: "Arabic", img: "https://quran-uni.com/wp-content/uploads/abdulbasit-abdulsamad.jpg" },
  { id: 3, name: "Ahmed Al-Ajmi", sub: "Arabic", img: "https://www.assabile.com/media/photo/full_size/ahmed-al-ajmi-979.jpg" }
];

const PRESET_COLORS = [
  '#000000', '#3E4A59', '#9E9E9E', '#FFFFFF',
  '#9E0B0B', '#FF1E1E', '#FFB02E', '#F7FF3C',
  '#137A2D', '#10B981', '#0EA5E9', '#0369A1',
  '#7E22CE', '#22D3EE', '#D946EF', '#1E37FF'
];

interface EnhancedVerse extends Verse {
  chapterId: number;
  translations: {
    lang: string;
    text: string;
  }[];
}

interface LastRead {
  id: number;
  type: 'surah' | 'parah';
  name: string;
  ayah?: number;
}

const cleanText = (text: string) => text ? text.replace(/[\uE000-\uF8FF]/g, '').replace(/\s+/g, ' ').trim() : "";

const Library: React.FC = () => {
  const [viewMode, setViewMode] = useState<'surah' | 'parah'>('surah');
  const [activeSurah, setActiveSurah] = useState<Surah | null>(null);
  const [activeJuz, setActiveJuz] = useState<Juz | null>(null);
  const [verses, setVerses] = useState<EnhancedVerse[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [enabledLangs, setEnabledLangs] = useState<string[]>(['English', 'Urdu']);
  const [showArabic, setShowArabic] = useState(true);
  const [selectedReciter, setSelectedReciter] = useState(7);
  
  const [activeModal, setActiveModal] = useState<{type: 'color' | 'size', lang: string} | null>(null);
  const [tempSetting, setTempSetting] = useState<{size?: number, color?: string} | null>(null);

  const [lastRead, setLastRead] = useState<LastRead | null>(() => {
    const saved = localStorage.getItem('imaan_quran_last_read');
    return saved ? JSON.parse(saved) : null;
  });

  const [langSettings, setLangSettings] = useState<Record<string, { size: number, color: string }>>(() => {
    const saved = localStorage.getItem('imaan_quran_visual_settings_v5');
    return saved ? JSON.parse(saved) : {
      "Arabic": { size: 1.6, color: '#FFFFFF' },
      "English": { size: 0.85, color: '#94A3B8' },
      "Urdu": { size: 1.25, color: '#FFFFFF' },
      "Hindi": { size: 0.85, color: '#94A3B8' },
      "Bangla": { size: 0.85, color: '#94A3B8' }
    };
  });

  useEffect(() => {
    localStorage.setItem('imaan_quran_visual_settings_v5', JSON.stringify(langSettings));
  }, [langSettings]);

  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [reflectionContent, setReflectionContent] = useState<string | null>(null);
  const [isReflectionLoading, setIsReflectionLoading] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playPromiseRef = useRef<Promise<void> | null>(null);

  const fetchQuranData = async (type: 'surah' | 'parah', id: number, currentLangs: string[]) => {
    setLoading(true);
    try {
      const resourceIds = currentLangs
        .map(l => (TRANSLATION_SOURCES as any)[l]?.id)
        .filter(id => id && id !== 0)
        .join(',');
      
      const transParam = resourceIds ? `&translations=${resourceIds}` : '';
      const typeKey = type === 'surah' ? 'chapter' : 'juz';
      const endpoint = `https://api.quran.com/api/v4/verses/by_${typeKey}/${id}?language=en${transParam}&fields=text_indopak&audio=${selectedReciter}&per_page=300`;
      
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error("API Network error");
      const data = await response.json();

      const mappedVerses: EnhancedVerse[] = data.verses.map((v: any) => ({
        number: v.verse_number,
        text: cleanText(v.text_indopak),
        chapterId: parseInt(v.verse_key.split(':')[0]),
        translations: currentLangs.map(langName => {
          const source = (TRANSLATION_SOURCES as any)[langName];
          const transObj = (v.translations || []).find((t: any) => t.resource_id == source.id);
          return { lang: langName, text: (transObj?.text || "Translation Unavailable").replace(/<\/?[^>]+(>|$)/g, "").trim() };
        }),
        audioUrl: v.audio?.url ? (v.audio.url.startsWith('http') ? v.audio.url : `https://verses.quran.com/${v.audio.url}`) : undefined
      }));
      setVerses(mappedVerses);

      const name = type === 'surah' ? 
        QURAN_SURAH_LIST.find(s => s.id === id)?.name_en || 'Surah' : 
        `Parah ${id}`;
      const newLastRead: LastRead = { id, type, name };
      setLastRead(newLastRead);
      localStorage.setItem('imaan_quran_last_read', JSON.stringify(newLastRead));

    } catch (err) { 
      console.error("Fetch failure:", err);
    } finally { setLoading(false); }
  };

  // React to language and reciter changes instantly
  useEffect(() => {
    if (readerOpen) {
      const activeId = activeSurah?.id || activeJuz?.id;
      if (activeId) {
        fetchQuranData(activeSurah ? 'surah' : 'parah', activeId, enabledLangs);
      }
    }
  }, [selectedReciter, readerOpen, enabledLangs]);

  const handleToggleLang = (lang: string) => {
    if (lang === 'Arabic') {
      setShowArabic(!showArabic);
      return;
    }

    setEnabledLangs(prev => 
      prev.includes(lang) 
        ? prev.filter(l => l !== lang) 
        : [...prev, lang]
    );
  };

  const handlePlay = async (v: EnhancedVerse) => {
    if (!audioRef.current) return;

    if (playingAyah === v.number) {
      if (playPromiseRef.current) {
        try {
          await playPromiseRef.current;
          audioRef.current.pause();
        } catch (e) {}
      } else {
        audioRef.current.pause();
      }
      setPlayingAyah(null);
    } else {
      if (playingAyah !== null) {
        if (playPromiseRef.current) {
          try { await playPromiseRef.current; audioRef.current.pause(); } catch (e) {}
        } else {
          audioRef.current.pause();
        }
      }

      if (v.audioUrl) {
        setPlayingAyah(v.number);
        audioRef.current.src = v.audioUrl;
        audioRef.current.load();
        const playPromise = audioRef.current.play();
        playPromiseRef.current = playPromise;
        try {
          await playPromise;
        } catch (err: any) {
          if (err.name !== 'AbortError') {
            console.error("Playback failed:", err);
            setPlayingAyah(null);
          }
        } finally {
          if (playPromiseRef.current === playPromise) {
            playPromiseRef.current = null;
          }
        }
      }
    }
  };

  const handleExplain = async (v: EnhancedVerse) => {
    setReflectionContent(null);
    setIsReflectionLoading(true);
    try {
      const res = await explainVerseService(v.text, enabledLangs[0] || "English");
      setReflectionContent(res || "Seek guidance through the remembrance of Allah.");
    } catch (err) {
      console.error("Explain error:", err);
      setReflectionContent("Knowledge comes from Allah. Reflection is temporarily unavailable.");
    } finally {
      setIsReflectionLoading(false);
    }
  };

  const handleCopy = (v: EnhancedVerse) => {
    const header = activeSurah ? `${activeSurah.name_en} : ${v.number}` : `Parah ${activeJuz?.id} : ${v.number}`;
    const text = `${v.text}\n\n${v.translations.map(t => `${t.lang}: ${t.text}`).join('\n')}\n\n[IMAANUP - ${header}]`;
    navigator.clipboard.writeText(text);
    alert("Ayat copied to clipboard");
  };

  const handleResume = () => {
    if (!lastRead) return;
    if (lastRead.type === 'surah') {
      const s = QURAN_SURAH_LIST.find(x => x.id === lastRead.id);
      if (s) {
        setActiveSurah(s);
        setActiveJuz(null);
        setReaderOpen(true);
      }
    } else {
      const j = QURAN_JUZ_LIST.find(x => x.id === lastRead.id);
      if (j) {
        setActiveJuz(j);
        setActiveSurah(null);
        setReaderOpen(true);
      }
    }
  };

  const openPicker = (type: 'color' | 'size', lang: string) => {
    setTempSetting({ size: langSettings[lang].size, color: langSettings[lang].color });
    setActiveModal({ type, lang });
  };

  const applyTempSetting = () => {
    if (!activeModal || !tempSetting) return;
    setLangSettings(prev => ({
      ...prev,
      [activeModal.lang]: { ...prev[activeModal.lang], ...(activeModal.type === 'size' ? { size: tempSetting.size } : { color: tempSetting.color }) }
    }));
    setActiveModal(null);
  };

  if (readerOpen) {
    return (
      <div className="fixed inset-0 z-[200] bg-[#010409] flex flex-col font-Outfit overflow-hidden">
        <audio ref={audioRef} onEnded={() => setPlayingAyah(null)} />
        
        {/* Reflection Overlay */}
        {(isReflectionLoading || reflectionContent) && (
          <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/85 backdrop-blur-xl" onClick={() => setReflectionContent(null)} />
            <div className="relative w-full max-w-[360px] glass-deep rounded-[2.2rem] border border-white/10 shadow-3xl p-6 animate-pro">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500">
                  <i className={`fas ${isReflectionLoading ? 'fa-spinner fa-spin' : 'fa-lightbulb'} text-base`}></i>
                </div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Divine Insight</h3>
                <div className="max-h-[40vh] overflow-y-auto no-scrollbar py-2 px-1">
                  {isReflectionLoading ? (
                    <p className="text-white/40 text-[8px] font-black uppercase tracking-[0.4em] animate-pulse">Consulting the Knowledge...</p>
                  ) : (
                    <p className="text-white/80 leading-relaxed text-[12px] font-medium italic">"{reflectionContent}"</p>
                  )}
                </div>
                <button onClick={() => setReflectionContent(null)} className="w-full py-3 glass border-white/10 rounded-2xl text-[8px] font-black uppercase tracking-widest text-yellow-500">Close</button>
              </div>
            </div>
          </div>
        )}

        {/* Visual Customization Modal */}
        {activeModal && (
          <div className="fixed inset-0 z-[700] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => setActiveModal(null)} />
            <div className="relative w-full max-w-[320px] glass-deep rounded-[2.5rem] overflow-hidden border border-white/10 shadow-3xl animate-pro p-8">
              <h3 className="text-[11px] font-black text-white uppercase tracking-widest text-center mb-6">{activeModal.lang} Settings</h3>
              {activeModal.type === 'color' ? (
                <div className="grid grid-cols-4 gap-4 py-2 justify-items-center">
                  {PRESET_COLORS.map(c => (
                    <button 
                      key={c} 
                      onClick={() => setTempSetting(p => ({...p, color: c}))}
                      className={`w-9 h-9 rounded-full border-2 transition-all ${tempSetting?.color === c ? 'border-yellow-500 scale-110 shadow-glow-yellow' : 'border-white/5'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="min-h-[80px] flex items-center justify-center glass rounded-2xl p-4 overflow-hidden">
                    <p className={`${activeModal.lang === 'Arabic' || activeModal.lang === 'Urdu' ? 'arabic-text' : 'font-Outfit'} text-center`} style={{ fontSize: `${tempSetting?.size}rem`, color: '#FFF' }}>
                      {(TRANSLATION_SOURCES as any)[activeModal.lang]?.sample || "Divine Word"}
                    </p>
                  </div>
                  <input 
                    type="range" min="0.5" max="3" step="0.05" 
                    value={tempSetting?.size || 1} 
                    onChange={(e) => setTempSetting(p => ({...p, size: parseFloat(e.target.value)}))}
                    className="w-full h-1.5 bg-white/10 rounded-full appearance-none accent-yellow-500"
                  />
                </div>
              )}
              <div className="flex gap-3 mt-8">
                <button onClick={() => setActiveModal(null)} className="flex-1 py-3 glass border-white/5 rounded-xl text-[8px] font-black uppercase tracking-widest text-white/40">Cancel</button>
                <button onClick={applyTempSetting} className="flex-1 py-3 bg-yellow-500 rounded-xl text-[8px] font-black uppercase tracking-widest text-black">Apply</button>
              </div>
            </div>
          </div>
        )}

        {/* Reader Header */}
        <div className="glass-deep border-b border-white/5 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
          <button onClick={() => {setReaderOpen(false); audioRef.current?.pause();}} className="w-9 h-9 rounded-xl glass border-white/10 flex items-center justify-center text-white/40 active:scale-90 transition-all">
            <i className="fas fa-arrow-left text-xs"></i>
          </button>
          <div className="text-center">
            <h2 className="text-[12px] font-black uppercase tracking-[0.2em] text-white">
              {activeSurah ? activeSurah.name_en : activeJuz?.name_en}
            </h2>
            <span className="text-[7px] font-bold text-yellow-500 uppercase tracking-[0.3em] block mt-0.5">
              {activeSurah ? `${activeSurah.verses_count} Verses` : `Sacred Segment ${activeJuz?.id}`}
            </span>
          </div>
          <button onClick={() => setShowSettings(!showSettings)} className={`w-9 h-9 rounded-xl glass border-white/10 flex items-center justify-center transition-all ${showSettings ? 'text-yellow-500 shadow-glow-yellow' : 'text-white/40'}`}>
            <i className="fas fa-cog text-xs"></i>
          </button>
        </div>

        {/* Reader Settings Overlay */}
        {showSettings && (
          <div className="absolute inset-0 top-[52px] z-[500] glass-deep flex flex-col animate-in slide-in-from-top duration-300">
             <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-8">
                <div className="space-y-4">
                   <div className="flex items-center gap-3">
                     <div className="w-1.5 h-3 bg-yellow-500 rounded-full"></div>
                     <h3 className="text-[10px] font-black text-white/60 uppercase tracking-[0.3em]">Translations</h3>
                   </div>
                   <div className="space-y-3">
                      {Object.keys(TRANSLATION_SOURCES).map(lang => {
                        const isEnabled = lang === 'Arabic' ? showArabic : enabledLangs.includes(lang);
                        return (
                          <div key={lang} className="flex items-center justify-between p-4 glass rounded-[2.5rem] border-white/5 group transition-all">
                            <div className="flex flex-col flex-1 cursor-pointer" onClick={() => handleToggleLang(lang)}>
                              <span className={`text-[12px] font-black ${isEnabled ? 'text-white' : 'text-white/20'}`}>{lang}</span>
                              <span className="text-[7px] text-white/10 font-bold uppercase tracking-widest">Script Global</span>
                            </div>
                            <div className="flex items-center gap-3">
                               <button onClick={() => openPicker('size', lang)} className="w-10 h-10 glass rounded-2xl flex items-center justify-center text-yellow-500 text-[10px] font-black hover:bg-white/5 active:scale-95 transition-all">AA</button>
                               <button 
                                 onClick={() => openPicker('color', lang)} 
                                 className="w-10 h-10 glass rounded-2xl flex items-center justify-center hover:bg-white/5 active:scale-95 transition-all"
                                 title="Choose Text Color"
                               >
                                 <div className="w-4 h-4 rounded-full border border-white/10 shadow-sm" style={{ backgroundColor: langSettings[lang].color }}></div>
                               </button>
                               <button 
                                 onClick={() => handleToggleLang(lang)} 
                                 className={`w-12 h-6.5 rounded-full relative transition-all duration-300 ${isEnabled ? 'bg-yellow-500 shadow-glow-yellow' : 'bg-white/5 border border-white/5'}`}
                               >
                                 <div className={`absolute top-1 w-4.5 h-4.5 bg-white rounded-full transition-all duration-300 shadow-md ${isEnabled ? 'right-1' : 'left-1'}`}></div>
                               </button>
                            </div>
                          </div>
                        );
                      })}
                   </div>
                </div>

                <div className="space-y-4 pb-10">
                   <div className="flex items-center gap-3">
                     <div className="w-1.5 h-3 bg-yellow-500 rounded-full"></div>
                     <h3 className="text-[10px] font-black text-white/60 uppercase tracking-[0.3em]">Reciter Selection</h3>
                   </div>
                   <div className="grid grid-cols-1 gap-3">
                      {RECITERS.map(r => (
                        <button 
                          key={r.id} 
                          onClick={() => { setSelectedReciter(r.id); setShowSettings(false); }} 
                          className={`p-4 rounded-[2rem] border flex items-center gap-4 transition-all ${selectedReciter === r.id ? 'bg-yellow-500/10 border-yellow-500/30' : 'glass border-white/5 opacity-50 hover:opacity-100 hover:border-white/10'}`}
                        >
                          <img src={r.img} className="w-12 h-12 rounded-2xl object-cover border border-white/10" alt={r.name} />
                          <div className="text-left flex-1">
                            <p className="text-[11px] font-black text-white uppercase tracking-wider">{r.name}</p>
                            <p className="text-[7px] font-bold text-yellow-500 uppercase tracking-widest mt-0.5">{r.sub}</p>
                          </div>
                          {selectedReciter === r.id && <i className="fas fa-check-circle text-yellow-500 text-sm"></i>}
                        </button>
                      ))}
                   </div>
                </div>
             </div>
             <div className="p-6 glass-deep border-t border-white/5 backdrop-blur-3xl">
               <button onClick={() => setShowSettings(false)} className="w-full py-4 bg-yellow-500 rounded-2xl text-[10px] font-black text-black uppercase tracking-widest shadow-glow-yellow active:scale-95 transition-all">Apply & Close</button>
             </div>
          </div>
        )}

        {/* Reader Main Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar py-6 px-4 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin"></div>
              <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.3em] mt-4">Retrieving Divine Wisdom...</span>
            </div>
          ) : (
            verses.map((v, idx) => (
              <div key={idx} className="verse-card rounded-[2rem] p-6 relative animate-pro bg-white/[0.01] border border-white/5">
                <div className="flex flex-col gap-6">
                  <div className="flex justify-between items-start">
                    <div className="w-9 h-9 min-w-[2.25rem] rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center">
                      <span className="text-[11px] font-black text-yellow-500">{v.number}</span>
                    </div>
                    {showArabic && (
                      <p className="arabic-text text-right flex-1 ml-5 leading-[2.4]" dir="rtl" style={{ fontSize: `${langSettings['Arabic'].size}rem`, color: langSettings['Arabic'].color }}>
                        {v.text}
                      </p>
                    )}
                  </div>
                  {v.translations.filter(t => enabledLangs.includes(t.lang)).map((t, tIdx) => (
                    <div key={tIdx} className="border-t border-white/5 pt-5">
                      <p className={`leading-relaxed ${t.lang === 'Urdu' ? 'arabic-text text-right text-[1.4rem]' : 'font-Outfit text-left text-white/70 text-[14px]'}`} dir={t.lang === 'Urdu' ? 'rtl' : 'ltr'} style={{ fontSize: `${langSettings[t.lang]?.size}rem`, color: langSettings[t.lang]?.color }}>
                        {t.text}
                      </p>
                    </div>
                  ))}
                  <div className="flex justify-end gap-3 pt-3">
                    <button onClick={() => handleCopy(v)} className="w-10 h-10 rounded-xl glass border-white/10 flex items-center justify-center text-white/40 active:scale-95 transition-all hover:text-white/60"><i className="far fa-copy text-[12px]"></i></button>
                    <button onClick={() => handlePlay(v)} className="w-10 h-10 rounded-xl glass border-white/10 flex items-center justify-center text-white/40 active:scale-95 transition-all hover:text-yellow-500"><i className={`fas ${playingAyah === v.number ? 'fa-pause' : 'fa-play'} text-[12px]`}></i></button>
                    <button onClick={() => handleExplain(v)} className="px-5 py-2.5 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-[9px] font-black uppercase tracking-widest active:scale-95 transition-all hover:bg-yellow-500/20">Explain</button>
                  </div>
                </div>
              </div>
            ))
          )}
          <div className="h-24" /> {/* Spacer */}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col space-y-6 animate-pro pt-4 px-1 font-Outfit overflow-hidden">
      {/* Header Section */}
      <div className="space-y-6 px-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black uppercase tracking-tighter text-white flex items-center gap-3">
            <span className="w-1.5 h-8 bg-yellow-500 rounded-full shadow-glow-yellow"></span> IMAANUP
          </h2>
          <div className="w-10 h-10 rounded-2xl glass border-white/10 flex items-center justify-center text-white/40 shadow-glow-yellow/5">
             <i className="fas fa-book-quran text-lg"></i>
          </div>
        </div>

        {/* Resume Hero Section */}
        {lastRead && (
          <div className="relative group overflow-hidden">
             <div className="absolute inset-0 bg-yellow-500/10 blur-3xl opacity-30 group-hover:opacity-60 transition-opacity"></div>
             <div className="relative glass p-5 rounded-[2.2rem] border border-yellow-500/20 shadow-glow-yellow/5">
                <div className="flex items-center justify-between gap-2">
                   <div className="flex items-center gap-4 overflow-hidden">
                      <div className="w-12 h-12 min-w-[3rem] rounded-[1rem] bg-yellow-500 flex items-center justify-center shadow-glow-yellow active:scale-95 transition-transform">
                         <i className="fas fa-bookmark text-black text-lg"></i>
                      </div>
                      <div className="overflow-hidden">
                         <span className="text-[8px] font-black text-yellow-500/60 uppercase tracking-widest mb-1 block">LAST SESSION</span>
                         <h3 className="text-[14px] font-black text-white truncate">{lastRead.name}</h3>
                      </div>
                   </div>
                   <button 
                     onClick={handleResume}
                     className="px-6 py-3 bg-yellow-500 rounded-xl text-[10px] font-black text-black uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap"
                   >
                     RESUME <i className="fas fa-chevron-right text-[8px]"></i>
                   </button>
                </div>
             </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex p-1.5 glass rounded-[1.8rem] border-white/5 relative overflow-hidden bg-white/5">
           <div 
             className="absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-yellow-500 rounded-[1.4rem] transition-all duration-500 ease-out shadow-glow-yellow" 
             style={{ left: viewMode === 'surah' ? '6px' : 'calc(50%)' }}
           ></div>
           <button onClick={() => setViewMode('surah')} className={`flex-1 py-3.5 relative z-10 text-[10px] font-black uppercase tracking-[0.2em] transition-all ${viewMode === 'surah' ? 'text-black' : 'text-white/40'}`}>Surahs</button>
           <button onClick={() => setViewMode('parah')} className={`flex-1 py-3.5 relative z-10 text-[10px] font-black uppercase tracking-[0.2em] transition-all ${viewMode === 'parah' ? 'text-black' : 'text-white/40'}`}>Parahs</button>
        </div>

        {/* Search */}
        <div className="relative">
          <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-white/20 text-sm"></i>
          <input 
            type="text" 
            placeholder="Search within the Divine word..." 
            className="w-full bg-white/[0.03] border border-white/5 rounded-3xl pl-14 pr-7 py-4 text-[12px] text-white outline-none focus:border-yellow-500/20 transition-all placeholder:text-white/10" 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
          />
        </div>
      </div>

      {/* Lists Section */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-32 space-y-3">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin"></div>
          </div>
        ) : (
          (viewMode === 'surah' ? QURAN_SURAH_LIST.filter(s => s.name_en.toLowerCase().includes(searchQuery.toLowerCase()) || s.id.toString() === searchQuery) : QURAN_JUZ_LIST).map(item => (
            <button 
              key={item.id} 
              onClick={() => { if(viewMode === 'surah') { setActiveSurah(item as Surah); setActiveJuz(null); setReaderOpen(true); } else { setActiveJuz(item as Juz); setActiveSurah(null); setReaderOpen(true); } }} 
              className="w-full group"
            >
              <div className="glass p-4 rounded-[1.8rem] border-white/5 group-hover:border-yellow-500/20 transition-all duration-500 flex items-center justify-between relative overflow-hidden">
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-10 h-10 min-w-[2.5rem] rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-center group-hover:bg-yellow-500 group-hover:border-yellow-500 transition-all duration-300 shadow-glow-yellow/5">
                    <span className="text-[11px] font-black text-white/30 group-hover:text-black">{item.id.toString().padStart(2, '0')}</span>
                  </div>
                  <div className="text-left">
                    <h4 className="text-[13px] font-black text-white group-hover:text-yellow-500 transition-colors leading-tight mb-1">{item.name_en}</h4>
                    <div className="flex items-center gap-2">
                       <span className="text-[8px] font-bold text-white/20 uppercase tracking-widest">{viewMode === 'surah' ? (item as Surah).revelation_type : 'DIVINE SEGMENT'}</span>
                       {viewMode === 'surah' && <span className="w-1 h-1 bg-white/10 rounded-full"></span>}
                       {viewMode === 'surah' && <span className="text-[8px] font-bold text-white/20 uppercase tracking-widest">{(item as Surah).verses_count} Ayahs</span>}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end relative z-10">
                  <span className="arabic-text text-base text-white/30 group-hover:text-yellow-500/80 transition-all duration-300">{item.name_ar}</span>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default Library;