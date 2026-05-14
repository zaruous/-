/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Difficulty, PUZZLE_IMAGES, DIFFICULTY_SETTINGS, MOBILE_DIFFICULTY_SETTINGS } from './constants';
import PuzzleBoard from './components/PuzzleBoard';
import { Gamepad2, Settings, Image as ImageIcon, Sparkles } from 'lucide-react';

export default function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [selectedImage, setSelectedImage] = useState(PUZZLE_IMAGES[0]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const currentSettings = isMobile ? MOBILE_DIFFICULTY_SETTINGS : DIFFICULTY_SETTINGS;

  const handleStart = () => {
    setGameStarted(true);
  };

  const handleBack = () => {
    setGameStarted(false);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-stone-50">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden h-screen z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full" />
      </div>

      <header className="relative z-10 w-full h-20 bg-white border-b border-stone-200 px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-stone-800">PUZZLE MASTER <span className="text-stone-400 font-normal ml-2">v1.2</span></h1>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">System Status</span>
            <span className="text-sm font-mono text-emerald-500 flex items-center gap-1.5 font-bold">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              READY
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-8">
        <AnimatePresence mode="wait">
          {!gameStarted ? (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full max-w-4xl flex flex-col gap-16"
            >
              <div className="text-center">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-stone-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-8"
                >
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  Premium Collection
                </motion.div>
                <h2 className="text-6xl md:text-8xl font-bold mb-6 tracking-tight text-stone-900 leading-none">
                  PURE <br /><span className="text-stone-300">FRAGMENTS</span>
                </h2>
                <p className="text-stone-500 max-w-md mx-auto text-lg">
                  A minimalist approach to the classic jigsaw experience.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-12">
                {/* Image Selection */}
                <div className="flex flex-col gap-6">
                  <div className="flex items-center gap-3 text-stone-400 text-[11px] font-bold uppercase tracking-[0.2em] px-1">
                    <ImageIcon className="w-4 h-4" />
                    Archive Selection
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {PUZZLE_IMAGES.map((img) => (
                      <button
                        key={img.id}
                        onClick={() => setSelectedImage(img)}
                        className={`group relative aspect-square rounded-2xl overflow-hidden border-2 transition-all ${
                          selectedImage.id === img.id 
                          ? 'border-indigo-600 ring-8 ring-indigo-50' 
                          : 'border-white shadow-sm hover:border-stone-300 transform hover:-translate-y-1'
                        }`}
                      >
                        <img 
                          src={img.url} 
                          alt={img.name} 
                          className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                          referrerPolicy="no-referrer"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty Selection */}
                <div className="flex flex-col gap-6">
                  <div className="flex items-center gap-3 text-stone-400 text-[11px] font-bold uppercase tracking-[0.2em] px-1">
                    <Settings className="w-4 h-4" />
                    Complexity Factor
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {(Object.keys(currentSettings) as Difficulty[]).map((diff) => (
                      <button
                        key={diff}
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${
                          selectedDifficulty === diff 
                          ? 'border-indigo-600 bg-indigo-50' 
                          : 'border-white bg-white shadow-sm text-stone-400 hover:border-stone-200'
                        }`}
                      >
                        <span className={`text-xl font-bold mb-1 ${selectedDifficulty === diff ? 'text-indigo-600' : 'text-stone-800'}`}>
                          {currentSettings[diff].label.split(' ')[0]}
                        </span>
                        <span className={`text-[10px] font-mono font-bold ${selectedDifficulty === diff ? 'text-indigo-400' : 'text-stone-300'}`}>
                          {currentSettings[diff].cols}X{currentSettings[diff].rows}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-auto p-4 bg-stone-100 rounded-2xl border border-stone-200">
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider mb-1">Estimated Difficulty</p>
                    <div className="w-full h-1 bg-stone-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 transition-all duration-500" 
                        style={{ width: selectedDifficulty === Difficulty.EASY ? '33%' : selectedDifficulty === Difficulty.MEDIUM ? '66%' : '100%' }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ y: -4, backgroundColor: '#1c1917' }}
                whileTap={{ scale: 0.98 }}
                onClick={handleStart}
                className="w-full py-6 bg-stone-900 text-white font-bold text-lg rounded-full shadow-2xl shadow-stone-200 transition-all flex items-center justify-center gap-4"
              >
                INITIALIZE PUZZLE
                <div className="w-6 h-6 border-2 border-white/20 rounded-full flex items-center justify-center">
                  <span className="text-[10px]">→</span>
                </div>
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="game"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full"
            >
              <PuzzleBoard 
                image={selectedImage.url} 
                difficulty={selectedDifficulty} 
                onBack={handleBack} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 p-8 text-center text-zinc-600 text-xs tracking-widest uppercase">
        © 2026 Mystic Jigsaw Puzzle / Powered by Antigravity
      </footer>
    </div>
  );
}
