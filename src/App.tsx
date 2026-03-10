import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, 
  Camera, 
  Music, 
  Calendar, 
  Sparkles, 
  Trash2, 
  Loader2, 
  ChevronRight,
  Plus,
  Image as ImageIcon,
  FileText,
  Send,
  Paperclip,
  ExternalLink
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { analyzeCompatibility, generateImage, generateUpgradsContent } from "./services/gemini";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PersonData {
  photos: string[];
  birthDate: string;
  musicLinks: string[];
}

type Tab = "compatibility" | "lab";

interface LabResult {
  fullPost: string;
  adText: string;
  hook: string;
}

interface CompatibilityResult {
  totalPercentage: number;
  report: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("compatibility");
  const [person1, setPerson1] = useState<PersonData>({ photos: [], birthDate: "", musicLinks: [] });
  const [person2, setPerson2] = useState<PersonData>({ photos: [], birthDate: "", musicLinks: [] });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [portrait, setPortrait] = useState<string | null>(null);
  const [isGeneratingPortrait, setIsGeneratingPortrait] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Content Lab State
  const [labText, setLabText] = useState("");
  const [labAuthorImage, setLabAuthorImage] = useState<string | null>(null);
  const [labResult, setLabResult] = useState<LabResult | null>(null);
  const [isLabGenerating, setIsLabGenerating] = useState(false);
  const labFileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (person: 1 | 2, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (person === 1) {
          setPerson1(prev => ({ ...prev, photos: [...prev.photos, base64].slice(0, 5) }));
        } else {
          setPerson2(prev => ({ ...prev, photos: [...prev.photos, base64].slice(0, 5) }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleLabImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setLabAuthorImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = (person: 1 | 2, index: number) => {
    if (person === 1) {
      setPerson1(prev => ({ ...prev, photos: prev.photos.filter((_, i) => i !== index) }));
    } else {
      setPerson2(prev => ({ ...prev, photos: prev.photos.filter((_, i) => i !== index) }));
    }
  };

  const addMusicLink = (person: 1 | 2) => {
    const link = prompt("Введите ссылку на музыку (Яндекс.Музыка, YouTube):");
    if (link) {
      if (person === 1) {
        setPerson1(prev => ({ ...prev, musicLinks: [...prev.musicLinks, link] }));
      } else {
        setPerson2(prev => ({ ...prev, musicLinks: [...prev.musicLinks, link] }));
      }
    }
  };

  const startAnalysis = async () => {
    if (!person1.birthDate || !person2.birthDate) {
      setError("Пожалуйста, укажите даты рождения обоих партнеров.");
      return;
    }
    setError(null);
    setIsAnalyzing(true);
    setResult(null);
    setPortrait(null);

    try {
      const data = await analyzeCompatibility({ person1, person2 });
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Произошла ошибка при анализе. Попробуйте еще раз.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generatePortrait = async () => {
    if (!result) return;
    setIsGeneratingPortrait(true);
    try {
      const img = await generateImage(`Create a romantic, artistic portrait of a couple based on this compatibility report: ${result.report.substring(0, 500)}. Style: Modern, atmospheric, high-quality digital art.`);
      setPortrait(img);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingPortrait(false);
    }
  };

  const handleLabGenerate = async () => {
    if (!labText) return;
    setIsLabGenerating(true);
    setLabResult(null);
    try {
      const texts = await generateUpgradsContent(labText);
      setLabResult(texts);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLabGenerating(false);
    }
  };

  return (
    <div className="min-h-screen relative pb-20">
      <div className="atmosphere" />
      
      {/* Header */}
      <header className="pt-12 pb-8 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-6"
        >
          <Sparkles className="w-4 h-4 text-orange-500" />
          <span className="text-xs font-medium tracking-widest uppercase text-white/60">AI Intelligence Core</span>
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-6xl md:text-8xl font-bold tracking-tighter mb-4 bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent"
        >
          {activeTab === "compatibility" ? "AiloveU" : "UPgrADS Lab"}
        </motion.h1>
        
        {/* Tabs */}
        <div className="flex justify-center gap-4 mt-8">
          <button 
            onClick={() => setActiveTab("compatibility")}
            className={cn(
              "px-6 py-2 rounded-full text-sm font-medium transition-all",
              activeTab === "compatibility" ? "bg-orange-600 text-white" : "bg-white/5 text-white/40 hover:text-white"
            )}
          >
            Compatibility
          </button>
          <button 
            onClick={() => setActiveTab("lab")}
            className={cn(
              "px-6 py-2 rounded-full text-sm font-medium transition-all",
              activeTab === "lab" ? "bg-orange-600 text-white" : "bg-white/5 text-white/40 hover:text-white"
            )}
          >
            Content Lab
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6">
        <AnimatePresence mode="wait">
          {activeTab === "compatibility" ? (
            <motion.div 
              key="comp"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <PersonCard 
                title="Первый партнер" 
                data={person1} 
                setData={setPerson1} 
                onPhotoUpload={(e) => handlePhotoUpload(1, e)}
                onRemovePhoto={(i) => removePhoto(1, i)}
              />
              <PersonCard 
                title="Второй партнер" 
                data={person2} 
                setData={setPerson2} 
                onPhotoUpload={(e) => handlePhotoUpload(2, e)}
                onRemovePhoto={(i) => removePhoto(2, i)}
              />

              <div className="lg:col-span-2 flex flex-col items-center gap-6 mt-8">
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <button
                  onClick={startAnalysis}
                  disabled={isAnalyzing}
                  className={cn(
                    "group relative px-12 py-5 rounded-2xl font-bold text-xl transition-all duration-500 overflow-hidden",
                    isAnalyzing ? "bg-white/5 text-white/20 cursor-not-allowed" : "bg-orange-600 hover:bg-orange-500 text-white shadow-[0_0_40px_rgba(255,78,0,0.3)]"
                  )}
                >
                  <div className="flex items-center gap-3 relative z-10">
                    {isAnalyzing ? <Loader2 className="w-6 h-6 animate-spin" /> : <Heart className="w-6 h-6 fill-current" />}
                    {isAnalyzing ? "Анализируем..." : "Рассчитать совместимость"}
                  </div>
                </button>
              </div>

              {result && (
                <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 glass-card p-8 md:p-12 mt-12">
                  {/* Visual Compatibility Circle Header */}
                  <div className="flex flex-col items-center gap-6 mb-12">
                    <div className="flex items-center justify-center gap-4 md:gap-8">
                      <div className="relative">
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-orange-500/30 shadow-[0_0_30px_rgba(255,78,0,0.2)]">
                          <img 
                            src={person1.photos[0] || "https://picsum.photos/seed/p1/200/200"} 
                            alt="Partner 1" 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-orange-600 rounded-full p-1.5 border-2 border-black">
                          <Heart className="w-3 h-3 text-white fill-current" />
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-center">
                        <div className="text-4xl md:text-6xl font-black tracking-tighter text-orange-500 drop-shadow-[0_0_15px_rgba(255,78,0,0.5)]">
                          {result.totalPercentage}%
                        </div>
                        <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-bold mt-1">Compatibility</div>
                      </div>

                      <div className="relative">
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-orange-500/30 shadow-[0_0_30px_rgba(255,78,0,0.2)]">
                          <img 
                            src={person2.photos[0] || "https://picsum.photos/seed/p2/200/200"} 
                            alt="Partner 2" 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="absolute -bottom-2 -left-2 bg-orange-600 rounded-full p-1.5 border-2 border-black">
                          <Heart className="w-3 h-3 text-white fill-current" />
                        </div>
                      </div>
                    </div>
                    <div className="h-px w-32 bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />
                  </div>

                  <div className="markdown-body">
                    <ReactMarkdown>{result.report}</ReactMarkdown>
                  </div>
                  
                  <div className="mt-12 pt-12 border-t border-white/10 flex flex-col items-center gap-8">
                    <h3 className="text-xl font-bold text-white/80">Визуализация вашего союза</h3>
                    {portrait ? (
                      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative group">
                        <img src={portrait} alt="Couple Portrait" className="w-full max-w-md rounded-2xl shadow-2xl border border-white/10" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                          <button onClick={() => setPortrait(null)} className="text-white/60 hover:text-white text-sm uppercase tracking-widest">Перегенерировать</button>
                        </div>
                      </motion.div>
                    ) : (
                      <button
                        onClick={generatePortrait}
                        disabled={isGeneratingPortrait}
                        className="flex items-center gap-3 px-8 py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white/80"
                      >
                        {isGeneratingPortrait ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                        {isGeneratingPortrait ? "Создаем шедевр..." : "Сгенерировать арт-портрет пары"}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="lab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="glass-card p-8 space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs uppercase tracking-widest text-white/40 font-bold">Исходный текст</label>
                    <button 
                      onClick={() => labFileInputRef.current?.click()}
                      className={cn(
                        "flex items-center gap-2 text-xs uppercase tracking-widest font-bold transition-colors",
                        labAuthorImage ? "text-orange-500" : "text-white/40 hover:text-white"
                      )}
                    >
                      <Paperclip className="w-4 h-4" />
                      {labAuthorImage ? "Картинка добавлена" : "Прикрепить картинку"}
                    </button>
                    <input 
                      type="file" 
                      ref={labFileInputRef} 
                      onChange={handleLabImageUpload} 
                      accept="image/*" 
                      className="hidden" 
                    />
                  </div>
                  <textarea 
                    value={labText}
                    onChange={(e) => setLabText(e.target.value)}
                    placeholder="Введите текст вашего поста или мысли..."
                    className="w-full h-40 bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-orange-500/50 transition-colors resize-none"
                  />
                  {labAuthorImage && (
                    <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-white/10">
                      <img src={labAuthorImage} alt="Author" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setLabAuthorImage(null)}
                        className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={handleLabGenerate}
                  disabled={isLabGenerating || !labText}
                  className="w-full py-4 bg-orange-600 hover:bg-orange-500 disabled:bg-white/5 disabled:text-white/20 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3"
                >
                  {isLabGenerating ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-5 h-5" />}
                  Сгенерировать контент
                </button>
              </div>

              {labResult && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                  {/* Full Post Section */}
                  <div className="glass-card p-8 space-y-6">
                    <div className="flex items-center gap-2 text-orange-500 font-bold uppercase tracking-widest text-sm">
                      <FileText className="w-4 h-4" />
                      <span>📱 ПОСТ АВТОРА</span>
                    </div>
                    
                    <div className="space-y-6">
                      {labAuthorImage && (
                        <img src={labAuthorImage} alt="Author" className="w-full rounded-2xl border border-white/10" />
                      )}
                      <div className="markdown-body">
                        <ReactMarkdown>{labResult.fullPost}</ReactMarkdown>
                      </div>

                      {/* Integrated Ad */}
                      <div className="pt-6 border-t border-white/10 space-y-4">
                        <p className="text-white/80 font-medium italic">
                          <span className="text-orange-500/80 not-italic font-bold text-[10px] uppercase tracking-widest mr-2">Реклама:</span>
                          {labResult.adText}
                        </p>
                        <a 
                          href="https://www.wildberries.ru/catalog/tags/krem-ot-zagara-dlja-lica-uvlazhnjausczii"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white px-8 py-3 rounded-xl font-bold text-sm transition-all shadow-lg shadow-orange-600/20"
                        >
                          🛒 КУПИТЬ НА WB
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Teaser Section */}
                  <div className="glass-card p-8 space-y-6">
                    <div className="flex items-center gap-2 text-orange-500 font-bold uppercase tracking-widest text-sm">
                      <Send className="w-4 h-4" />
                      <span>✈️ ИНТРИГУЮЩИЙ ТИЗЕР</span>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="relative rounded-2xl overflow-hidden border border-white/10">
                        {labAuthorImage ? (
                          <img src={labAuthorImage} alt="Teaser" className="w-full aspect-video object-cover" />
                        ) : (
                          <div className="w-full aspect-video bg-white/5 flex items-center justify-center text-white/20">
                            <ImageIcon className="w-12 h-12" />
                          </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                          <p className="text-white font-medium text-lg leading-snug">{labResult.hook}</p>
                        </div>
                      </div>
                      
                      <div className="flex justify-center">
                        <button className="flex items-center gap-2 px-8 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-all">
                          ПОДРОБНЕЕ ➡️
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-20 text-center text-white/20 text-xs uppercase tracking-[0.3em]">
        &copy; 2024 AiloveU &bull; Powered by Google Gemini
      </footer>
    </div>
  );
}

interface PersonCardProps {
  title: string;
  data: PersonData;
  setData: React.Dispatch<React.SetStateAction<PersonData>>;
  onPhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: (index: number) => void;
}

function PersonCard({ title, data, setData, onPhotoUpload, onRemovePhoto }: PersonCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [musicInput, setMusicInput] = useState("");

  const handleAddMusic = () => {
    if (musicInput.trim()) {
      setData(prev => ({ ...prev, musicLinks: [...prev.musicLinks, musicInput.trim()] }));
      setMusicInput("");
    }
  };

  return (
    <motion.div whileHover={{ y: -5 }} className="glass-card p-8 flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-white/90">{title}</h2>
        <Heart className="w-5 h-5 text-orange-500/50" />
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-semibold">
          <Camera className="w-4 h-4" />
          <span>Фотографии (до 5)</span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {data.photos.map((photo, i) => (
            <div key={i} className="aspect-square rounded-lg overflow-hidden relative group border border-white/10">
              <img src={photo} alt="" className="w-full h-full object-cover" />
              <button onClick={() => onRemovePhoto(i)} className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {data.photos.length < 5 && (
            <button onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-lg border border-dashed border-white/20 hover:border-orange-500/50 flex items-center justify-center text-white/20 hover:text-orange-500/50 transition-all">
              <Plus className="w-6 h-6" />
            </button>
          )}
        </div>
        <input type="file" ref={fileInputRef} onChange={onPhotoUpload} multiple accept="image/*" className="hidden" />
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-semibold">
          <Calendar className="w-4 h-4" />
          <span>Дата рождения</span>
        </div>
        <input type="date" value={data.birthDate} onChange={(e) => setData(prev => ({ ...prev, birthDate: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500/50 transition-colors" />
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-semibold">
          <Music className="w-4 h-4" />
          <span>Музыкальные вкусы</span>
        </div>
        <div className="space-y-3">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={musicInput}
              onChange={(e) => setMusicInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddMusic()}
              placeholder="Ссылка на музыку..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 transition-colors"
            />
            <button 
              onClick={handleAddMusic}
              className="p-2 bg-orange-600 rounded-xl text-white hover:bg-orange-500 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
            {data.musicLinks.map((link, i) => (
              <div key={i} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white/60">
                <span className="truncate max-w-[200px]">{link}</span>
                <button onClick={() => setData(prev => ({ ...prev, musicLinks: prev.musicLinks.filter((_, idx) => idx !== i) }))} className="text-white/20 hover:text-red-400 transition-colors">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
