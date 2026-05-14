/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Piece, GameState, EdgeType } from '../types';
import { Difficulty, DIFFICULTY_SETTINGS, MOBILE_DIFFICULTY_SETTINGS } from '../constants';
import { Trophy, RotateCcw, Timer, MousePointer2, Image as ImageIcon, CircleCheck, AlertCircle } from 'lucide-react';

interface PuzzleBoardProps {
  image: string;
  difficulty: Difficulty;
  onBack: () => void;
}

export default function PuzzleBoard({ image, difficulty, onBack }: PuzzleBoardProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const settings = isMobile ? MOBILE_DIFFICULTY_SETTINGS[difficulty] : DIFFICULTY_SETTINGS[difficulty];
  const { rows, cols } = settings;
  const totalPieces = rows * cols;

  const [gameState, setGameState] = useState<GameState>({
    pieces: [],
    image,
    rows,
    cols,
    isCompleted: false,
    moves: 0,
    startTime: null,
    elapsedTime: 0,
  });

  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [showError, setShowError] = useState(false);

  const generatePieceShapes = useCallback(() => {
    const pieces: Piece[] = [];
    const internalEdges: Record<string, EdgeType> = {};

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const index = r * cols + c;
        
        // Vertical boundary to the right
        if (c < cols - 1) {
          internalEdges[`v-${r}-${c}`] = Math.random() > 0.5 ? EdgeType.TAB : EdgeType.BLANK;
        }
        
        // Horizontal boundary below
        if (r < rows - 1) {
          internalEdges[`h-${r}-${c}`] = Math.random() > 0.5 ? EdgeType.TAB : EdgeType.BLANK;
        }

        const top = r === 0 ? EdgeType.FLAT : (internalEdges[`h-${r-1}-${c}`] === EdgeType.TAB ? EdgeType.BLANK : EdgeType.TAB);
        const left = c === 0 ? EdgeType.FLAT : (internalEdges[`v-${r}-${c-1}`] === EdgeType.TAB ? EdgeType.BLANK : EdgeType.TAB);
        const right = c === cols - 1 ? EdgeType.FLAT : internalEdges[`v-${r}-${c}`];
        const bottom = r === rows - 1 ? EdgeType.FLAT : internalEdges[`h-${r}-${c}`];

        pieces.push({
          id: index,
          correctIndex: index,
          currentIndex: index,
          edges: { top, right, bottom, left }
        });
      }
    }
    return pieces;
  }, [rows, cols]);

  const initGame = useCallback(() => {
    const initialPieces = generatePieceShapes();

    // Shuffle
    const shuffled = [...initialPieces];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = shuffled[i].currentIndex;
      shuffled[i].currentIndex = shuffled[j].currentIndex;
      shuffled[j].currentIndex = temp;
    }

    setGameState({
      pieces: shuffled,
      image,
      rows,
      cols,
      isCompleted: false,
      moves: 0,
      startTime: Date.now(),
      elapsedTime: 0,
    });
    setSelectedPieceIndex(null);
    setShowError(false);
  }, [image, rows, cols, generatePieceShapes]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (gameState.startTime && !gameState.isCompleted) {
      const interval = setInterval(() => {
        setGameState(prev => ({
          ...prev,
          elapsedTime: Math.floor((Date.now() - (prev.startTime || Date.now())) / 1000),
        }));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameState.startTime, gameState.isCompleted]);

  const handlePieceClick = (index: number) => {
    if (gameState.isCompleted) return;
    setShowError(false);

    if (selectedPieceIndex === null) {
      setSelectedPieceIndex(index);
    } else {
      if (selectedPieceIndex === index) {
        setSelectedPieceIndex(null);
        return;
      }

      const newPieces = [...gameState.pieces];
      const pieceA = newPieces.find(p => p.currentIndex === selectedPieceIndex);
      const pieceB = newPieces.find(p => p.currentIndex === index);

      if (pieceA && pieceB) {
        const temp = pieceA.currentIndex;
        pieceA.currentIndex = pieceB.currentIndex;
        pieceB.currentIndex = temp;
      }

      setGameState(prev => ({
        ...prev,
        pieces: newPieces,
        moves: prev.moves + 1,
      }));
      setSelectedPieceIndex(null);
    }
  };

  const handleCheck = () => {
    const isCorrect = gameState.pieces.every(p => p.currentIndex === p.correctIndex);
    if (isCorrect) {
      setGameState(prev => ({ ...prev, isCompleted: true }));
    } else {
      setShowError(true);
      setTimeout(() => setShowError(false), 2000);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getPiecePath = (edges: Piece['edges']) => {
    const tabSize = 18; // percent
    const p1 = 30;
    const p2 = 40;
    const p3 = 60;
    const p4 = 70;
    
    let path = "polygon(";
    
    // Top
    path += `0% 0%, `;
    if (edges.top === EdgeType.TAB) {
      path += `${p1}% 0%, ${p2}% -${tabSize}%, ${p3}% -${tabSize}%, ${p4}% 0%, `;
    } else if (edges.top === EdgeType.BLANK) {
      path += `${p1}% 0%, ${p2}% ${tabSize}%, ${p3}% ${tabSize}%, ${p4}% 0%, `;
    }
    path += `100% 0%, `;
    
    // Right
    if (edges.right === EdgeType.TAB) {
      path += `100% ${p1}%, ${100+tabSize}% ${p2}%, ${100+tabSize}% ${p3}%, 100% ${p4}%, `;
    } else if (edges.right === EdgeType.BLANK) {
      path += `100% ${p1}%, ${100-tabSize}% ${p2}%, ${100-tabSize}% ${p3}%, 100% ${p4}%, `;
    }
    path += `100% 100%, `;
    
    // Bottom
    if (edges.bottom === EdgeType.TAB) {
      path += `${p4}% 100%, ${p3}% ${100+tabSize}%, ${p2}% ${100+tabSize}%, ${p1}% 100%, `;
    } else if (edges.bottom === EdgeType.BLANK) {
      path += `${p4}% 100%, ${p3}% ${100-tabSize}%, ${p2}% ${100-tabSize}%, ${p1}% 100%, `;
    }
    path += `0% 100%, `;
    
    // Left
    if (edges.left === EdgeType.TAB) {
      path += `0% ${p4}%, -${tabSize}% ${p3}%, -${tabSize}% ${p2}%, 0% ${p1}%, `;
    } else if (edges.left === EdgeType.BLANK) {
      path += `0% ${p4}%, ${tabSize}% ${p3}%, ${tabSize}% ${p2}%, 0% ${p1}%, `;
    }
    
    path += `0% 0%)`;
    return path;
  };

  const sortedPieces = useMemo(() => 
    [...gameState.pieces].sort((a, b) => a.currentIndex - b.currentIndex),
    [gameState.pieces]
  );

  return (
    <div className="flex flex-col items-center gap-12 w-full max-w-5xl mx-auto p-4">
      {/* HUD - Clean Stone Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {[
          { label: 'Grid Size', value: `${cols}x${rows}`, icon: null },
          { label: 'Moves Made', value: gameState.moves, icon: null },
          { label: 'Elapsed Time', value: formatTime(gameState.elapsedTime), icon: <Timer className="w-4 h-4 text-indigo-500" /> },
          { label: 'Complexity', value: difficulty === Difficulty.EASY ? '하' : difficulty === Difficulty.MEDIUM ? '중' : '상', icon: null },
        ].map((item, idx) => (
          <div key={idx} className="flex flex-col bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
            <span className="text-stone-400 text-[10px] uppercase tracking-[0.2em] font-bold mb-2">{item.label}</span>
            <div className="flex items-center gap-2">
              {item.icon}
              <span className="text-2xl font-mono font-bold text-stone-800">{item.value}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start w-full">
        {/* Sidebar: Preview Section */}
        <aside className="w-full md:w-64 flex flex-col gap-6">
          <div className="p-4 bg-white rounded-2xl border border-stone-200 shadow-sm leading-none overflow-hidden">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-bold mb-4">Reference</h3>
            <div className="relative aspect-square rounded-xl overflow-hidden bg-stone-100 ring-4 ring-white shadow-inner">
              <img src={image} alt="Reference" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="mt-4 flex items-center gap-2 text-stone-400 text-[10px] font-bold uppercase tracking-wider">
              <ImageIcon className="w-3 h-3" />
              Source Image
            </div>
          </div>
          
          <button 
            onClick={initGame}
            className="flex items-center justify-center gap-3 w-full py-4 bg-white border border-stone-200 text-stone-600 font-bold rounded-2xl hover:bg-stone-50 transition-all shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            RESTART
          </button>
        </aside>

        {/* Board */}
        <div className="flex-1 w-full flex flex-col items-center gap-8 translate-y-4">
          <div 
            className="relative w-full max-w-[500px] bg-stone-200/50 p-0"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${cols}, 1fr)`,
              gridTemplateRows: `repeat(${rows}, 1fr)`,
              aspectRatio: `${cols}/${rows}`,
            }}
          >
            {sortedPieces.map((piece) => {
              const r_correct = Math.floor(piece.correctIndex / cols);
              const c_correct = piece.correctIndex % cols;
              
              const bgSizeX = cols * 100;
              const bgSizeY = rows * 100;
              const xPos = (c_correct / (cols - 1)) * 100;
              const yPos = (r_correct / (rows - 1)) * 100;

              const isSelected = selectedPieceIndex === piece.currentIndex;
              const clipPath = getPiecePath(piece.edges);

              return (
                <div key={piece.id} className="relative z-0">
                  <motion.div
                    layoutId={`piece-${piece.id}`}
                    onClick={() => handlePieceClick(piece.currentIndex)}
                    initial={false}
                    className={`absolute inset-0 cursor-pointer transition-all duration-300 z-[1] ${
                      isSelected ? 'z-[10] scale-105 shadow-2xl' : 'hover:z-[2]'
                    }`}
                    style={{
                      backgroundImage: `url(${image})`,
                      backgroundSize: `${bgSizeX}% ${bgSizeY}%`,
                      backgroundPosition: `${xPos}% ${yPos}%`,
                      clipPath: clipPath,
                      WebkitClipPath: clipPath,
                    }}
                  >
                    <div className={`absolute inset-0 bg-indigo-500 transition-opacity duration-300 ${
                      isSelected ? 'opacity-30' : 'opacity-0'
                    }`} />
                    {/* Visual border for the piece shape */}
                    <div 
                      className="absolute inset-0 border border-black/10"
                      style={{ clipPath: clipPath, WebkitClipPath: clipPath }}
                    />
                  </motion.div>
                </div>
              );
            })}

            {/* Completion Overlay */}
            <AnimatePresence>
              {gameState.isCompleted && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-[-40px] z-[100] flex flex-col items-center justify-center bg-white/95 backdrop-blur-sm shadow-2xl border border-stone-200 rounded-3xl"
                >
                  <motion.div
                    initial={{ scale: 0.9, y: 10 }}
                    animate={{ scale: 1, y: 0 }}
                    className="p-12 text-center"
                  >
                    <div className="mb-8 flex justify-center">
                      <div className="p-5 bg-stone-900 rounded-2xl shadow-xl shadow-stone-200">
                        <Trophy className="w-12 h-12 text-white" />
                      </div>
                    </div>
                    <h2 className="text-4xl font-bold text-stone-900 mb-2 tracking-tight uppercase">EXCEPTIONAL</h2>
                    <p className="text-stone-400 mb-10 font-medium">
                      You solved the fragment assembly in <span className="text-stone-900 font-mono">{gameState.moves}</span> moves and <span className="text-stone-900 font-mono">{formatTime(gameState.elapsedTime)}</span>.
                    </p>
                    <div className="flex flex-col gap-4">
                      <button
                        onClick={initGame}
                        className="flex items-center justify-center gap-3 px-12 py-5 bg-stone-900 text-white font-bold rounded-full hover:bg-stone-800 transition-all shadow-xl shadow-stone-300"
                      >
                        <RotateCcw className="w-5 h-5" />
                        NEW CHALLENGE
                      </button>
                      <button
                        onClick={onBack}
                        className="text-stone-400 font-bold hover:text-stone-600 transition-colors uppercase tracking-[0.2em] text-[10px] pt-4"
                      >
                        Exit to Menu
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Check Solution Button */}
          <div className="flex flex-col items-center gap-4">
            <AnimatePresence mode="wait">
              {showError ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-500 rounded-full border border-red-100 text-xs font-bold uppercase tracking-widest"
                >
                  <AlertCircle className="w-4 h-4" />
                  Puzzle Incomplete
                </motion.div>
              ) : (
                <motion.button
                  key="check"
                  whileHover={{ y: -2, backgroundColor: '#4f46e5' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCheck}
                  className="px-12 py-5 bg-indigo-600 text-white font-bold rounded-full shadow-xl shadow-indigo-100 transition-all flex items-center gap-3"
                >
                  <CircleCheck className="w-5 h-5" />
                  CHECK SOLUTION
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Floating Action Hint */}
      <div className="flex items-center gap-4 p-4 bg-white rounded-full border border-stone-200 shadow-sm text-stone-400 font-bold text-[10px] uppercase tracking-widest">
        <MousePointer2 className="w-4 h-4 text-indigo-500" />
        Select two fragments to interchange positions
      </div>
    </div>
  );
}
