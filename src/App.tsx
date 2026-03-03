import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Trophy, Users } from 'lucide-react';

type Player = 'X' | 'O' | null;

const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export default function App() {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState<boolean>(true);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [scores, setScores] = useState({ X: 0, O: 0 });
  const [isDraw, setIsDraw] = useState<boolean>(false);

  const currentPlayer = xIsNext ? 'X' : 'O';

  const checkWinner = (squares: Player[]) => {
    for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
      const [a, b, c] = WINNING_COMBINATIONS[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: [a, b, c] };
      }
    }
    return null;
  };

  const handleClick = (index: number) => {
    if (board[index] || winningLine) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);

    const winResult = checkWinner(newBoard);
    if (winResult) {
      setWinningLine(winResult.line);
      setScores(prev => ({ ...prev, [winResult.winner as string]: prev[winResult.winner as keyof typeof prev] + 1 }));
    } else if (!newBoard.includes(null)) {
      setIsDraw(true);
    } else {
      setXIsNext(!xIsNext);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setWinningLine(null);
    setIsDraw(false);
  };

  const resetScores = () => {
    setScores({ X: 0, O: 0 });
    resetGame();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-4 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-8 text-center"
      >
        <h1 className="text-5xl md:text-6xl font-black tracking-tighter mb-2 bg-gradient-to-br from-indigo-400 to-violet-600 bg-clip-text text-transparent">
          TIC TAC TOE
        </h1>
        <p className="text-zinc-400 font-medium tracking-wide uppercase text-sm">
          React Edition
        </p>
      </motion.div>

      {/* Score Board */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex gap-6 mb-8"
      >
        <div className={`px-6 py-3 rounded-2xl flex flex-col items-center border-2 transition-colors ${!winningLine && xIsNext && !isDraw ? 'border-indigo-500 bg-indigo-500/10' : 'border-zinc-800 bg-zinc-900'}`}>
          <span className="text-xs font-bold text-zinc-500 mb-1">PLAYER X</span>
          <span className="text-3xl font-black text-indigo-400">{scores.X}</span>
        </div>
        <div className={`px-6 py-3 rounded-2xl flex flex-col items-center border-2 transition-colors ${!winningLine && !xIsNext && !isDraw ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-800 bg-zinc-900'}`}>
          <span className="text-xs font-bold text-zinc-500 mb-1">PLAYER O</span>
          <span className="text-3xl font-black text-emerald-400">{scores.O}</span>
        </div>
      </motion.div>

      {/* Game Board */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="relative"
      >
        <div className="grid grid-cols-3 gap-3 p-4 bg-zinc-900 rounded-3xl shadow-2xl shadow-black/50 border border-zinc-800">
          {board.map((cell, index) => {
            const isWinningCell = winningLine?.includes(index);
            return (
              <motion.button
                key={index}
                whileHover={!cell && !winningLine ? { scale: 0.95 } : {}}
                whileTap={!cell && !winningLine ? { scale: 0.9 } : {}}
                onClick={() => handleClick(index)}
                className={`w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-2xl text-5xl sm:text-6xl md:text-7xl font-black flex items-center justify-center transition-colors
                  ${!cell && !winningLine ? 'hover:bg-zinc-800 cursor-pointer' : 'cursor-default'}
                  ${cell ? 'bg-zinc-800/50' : 'bg-zinc-950'}
                  ${isWinningCell ? (cell === 'X' ? 'bg-indigo-500/20 text-indigo-400 shadow-[0_0_30px_rgba(99,102,241,0.3)]' : 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)]') : ''}
                  ${!isWinningCell && cell === 'X' ? 'text-indigo-500' : ''}
                  ${!isWinningCell && cell === 'O' ? 'text-emerald-500' : ''}
                `}
              >
                <AnimatePresence mode="popLayout">
                  {cell && (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0, rotate: cell === 'X' ? -45 : 45 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                      {cell}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
        
        {/* Game Over Overlay */}
        <AnimatePresence>
          {(winningLine || isDraw) && (
            <motion.div 
              initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
              animate={{ opacity: 1, backdropFilter: 'blur(4px)' }}
              exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-zinc-950/60 rounded-3xl"
            >
              <motion.div 
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-zinc-900 border border-zinc-700 p-6 rounded-2xl shadow-2xl flex flex-col items-center text-center max-w-[80%]"
              >
                {winningLine ? (
                  <>
                    <Trophy className={`w-12 h-12 mb-3 ${board[winningLine[0]] === 'X' ? 'text-indigo-400' : 'text-emerald-400'}`} />
                    <h2 className="text-3xl font-black mb-1">
                      <span className={board[winningLine[0]] === 'X' ? 'text-indigo-400' : 'text-emerald-400'}>
                        {board[winningLine[0]]}
                      </span> WINS!
                    </h2>
                  </>
                ) : (
                  <>
                    <Users className="w-12 h-12 mb-3 text-zinc-400" />
                    <h2 className="text-3xl font-black mb-1 text-zinc-300">DRAW!</h2>
                  </>
                )}
                <p className="text-zinc-400 text-sm mb-6">Great game! Ready for another round?</p>
                <button 
                  onClick={resetGame}
                  className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold hover:bg-zinc-200 transition-colors active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Controls */}
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-10 flex gap-4"
      >
        <button 
          onClick={resetGame}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 transition-colors border border-zinc-800 text-sm font-medium"
        >
          <RotateCcw className="w-4 h-4" />
          Restart
        </button>
        <button 
          onClick={resetScores}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 transition-colors border border-zinc-800 text-sm font-medium"
        >
          <Trophy className="w-4 h-4" />
          Reset Scores
        </button>
      </motion.div>
    </div>
  );
}
