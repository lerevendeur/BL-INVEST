import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { Gamepad2, Coins, Trophy, Medal } from 'lucide-react';
import { socket } from '../socket';

interface DinoGameProps {
  username: string;
  onReward: (user: any) => void;
  leaderboard: { username: string, highScore: number }[];
}

export function DinoGame({ username, onReward, leaderboard }: DinoGameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  
  // Find current user's high score from leaderboard
  const currentUserHighScore = leaderboard.find(u => u.username === username)?.highScore || 0;
  const [highScore, setHighScore] = useState(currentUserHighScore);

  useEffect(() => {
    setHighScore(currentUserHighScore);
  }, [currentUserHighScore]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  
  // Game state refs (to avoid dependency issues in loop)
  const state = useRef({
    dinoY: 0,
    dinoVelocity: 0,
    isJumping: false,
    obstacles: [] as { x: number, width: number, height: number }[],
    score: 0,
    lastRewardScore: 0,
    speed: 5,
    frameCount: 0
  });

  const GRAVITY = 0.6;
  const JUMP_STRENGTH = -12;
  const GROUND_Y = 200;
  const DINO_SIZE = 40;

  const jump = useCallback(() => {
    if (!state.current.isJumping && isPlaying && !isGameOver) {
      state.current.isJumping = true;
      state.current.dinoVelocity = JUMP_STRENGTH;
    }
  }, [isPlaying, isGameOver]);

  const startGame = () => {
    state.current = {
      dinoY: GROUND_Y,
      dinoVelocity: 0,
      isJumping: false,
      obstacles: [],
      score: 0,
      lastRewardScore: 0,
      speed: 5,
      frameCount: 0
    };
    setIsPlaying(true);
    setIsGameOver(false);
    setScore(0);
  };

  const gameLoop = useCallback(() => {
    if (!isPlaying || isGameOver) return;
    
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;

    const canvas = canvasRef.current;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- TIKTOK 67 DRILL BACKGROUND ---
    // Dark gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#000000');
    gradient.addColorStop(1, '#1a0b2e'); // Deep purple
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Moving neon grid lines
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.15)'; // Purple
    ctx.lineWidth = 1;
    ctx.beginPath();
    const speedOffset = (state.current.frameCount * state.current.speed * 0.5) % 50;
    for (let i = 0; i < canvas.width + 100; i += 50) {
      ctx.moveTo(i - speedOffset, GROUND_Y + DINO_SIZE);
      ctx.lineTo(i - speedOffset - 150, canvas.height);
    }
    ctx.stroke();

    // Floating "67" and "EKIP" text in background
    ctx.fillStyle = 'rgba(139, 92, 246, 0.1)';
    ctx.font = 'bold 80px Impact, sans-serif';
    const bgTextOffset = (state.current.frameCount * state.current.speed * 0.3) % 800;
    for (let i = 0; i < 4; i++) {
      ctx.fillText('67', i * 400 - bgTextOffset + 100, 100 + Math.sin(state.current.frameCount / 20 + i) * 20);
      ctx.fillText('EKIP', i * 400 - bgTextOffset + 300, 180 + Math.cos(state.current.frameCount / 25 + i) * 20);
    }

    // Update Dino
    state.current.dinoVelocity += GRAVITY;
    state.current.dinoY += state.current.dinoVelocity;

    if (state.current.dinoY > GROUND_Y) {
      state.current.dinoY = GROUND_Y;
      state.current.isJumping = false;
      state.current.dinoVelocity = 0;
    }

    // Draw Ground
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + DINO_SIZE);
    ctx.lineTo(canvas.width, GROUND_Y + DINO_SIZE);
    ctx.strokeStyle = '#8b5cf6'; // Neon purple ground
    ctx.lineWidth = 3;
    ctx.shadowColor = '#8b5cf6';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0; // reset

    // Draw Dino (67)
    ctx.fillStyle = '#10b981'; // Neon emerald
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 15;
    ctx.font = 'bold 36px Inter, sans-serif';
    ctx.fillText('67', 50, state.current.dinoY + DINO_SIZE - 5);
    ctx.shadowBlur = 0; // reset

    // Spawn Obstacles
    state.current.frameCount++;
    if (state.current.frameCount % Math.max(50, 100 - Math.floor(state.current.speed * 5)) === 0) {
      state.current.obstacles.push({
        x: canvas.width,
        width: 20 + Math.random() * 20,
        height: 30 + Math.random() * 40
      });
    }

    // Update & Draw Obstacles
    for (let i = state.current.obstacles.length - 1; i >= 0; i--) {
      const obs = state.current.obstacles[i];
      obs.x -= state.current.speed;

      // Draw obstacle (Neon pink/red)
      ctx.fillStyle = '#f43f5e';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 10;
      ctx.fillRect(obs.x, GROUND_Y + DINO_SIZE - obs.height, obs.width, obs.height);
      ctx.shadowBlur = 0;

      // Collision Detection
      const dinoRect = { x: 50, y: state.current.dinoY, w: 35, h: DINO_SIZE };
      const obsRect = { x: obs.x, y: GROUND_Y + DINO_SIZE - obs.height, w: obs.width, h: obs.height };

      if (
        dinoRect.x < obsRect.x + obsRect.w &&
        dinoRect.x + dinoRect.w > obsRect.x &&
        dinoRect.y < obsRect.y + obsRect.h &&
        dinoRect.y + dinoRect.h > obsRect.y
      ) {
        setIsGameOver(true);
        setIsPlaying(false);
        const finalScore = Math.floor(state.current.score);
        if (finalScore > highScore) {
          setHighScore(finalScore);
          socket.emit('updateHighScore', { username, score: finalScore });
        }
        return;
      }

      if (obs.x + obs.width < 0) {
        state.current.obstacles.splice(i, 1);
      }
    }

    // Update Score (meters)
    state.current.score += 0.05;
    const currentMeters = Math.floor(state.current.score);
    
    setScore(prev => {
      if (currentMeters > prev) return currentMeters;
      return prev;
    });

    // Increase speed slightly
    state.current.speed += 0.0015;

    // Check for reward (every 10 meters)
    if (currentMeters > 0 && currentMeters % 10 === 0 && currentMeters > state.current.lastRewardScore) {
      state.current.lastRewardScore = currentMeters;
      socket.emit('dinoReward', { username }, (res: any) => {
        if (res.success) {
          onReward(res.user);
        }
      });
    }

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [isPlaying, isGameOver, highScore, username, onReward]);

  useEffect(() => {
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, gameLoop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (!isPlaying && !isGameOver) {
          startGame();
        } else if (isGameOver) {
          startGame();
        } else {
          jump();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isGameOver, jump]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Gamepad2 className="w-8 h-8 text-emerald-500" />
          <h2 className="text-3xl font-bold tracking-tight">Tarifs (Le Jeu du 67)</h2>
        </div>
        <div className="flex items-center gap-6 bg-zinc-900/80 px-6 py-3 rounded-xl border border-zinc-800">
          <div className="text-center">
            <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Score</p>
            <p className="text-2xl font-mono font-bold text-zinc-100">{score}m</p>
          </div>
          <div className="w-px h-8 bg-zinc-800"></div>
          <div className="text-center">
            <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Record</p>
            <p className="text-2xl font-mono font-bold text-emerald-500">{highScore}m</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Game Area */}
        <div className="lg:col-span-2 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 shadow-xl text-center relative overflow-hidden">
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-emerald-500/10 text-emerald-500 px-3 py-1.5 rounded-lg border border-emerald-500/20 z-10">
            <Coins className="w-4 h-4" />
            <span className="text-sm font-medium">+5 CR tous les 10m</span>
          </div>

          <canvas 
            ref={canvasRef}
            width={800}
            height={300}
            onClick={() => {
              if (!isPlaying && !isGameOver) startGame();
              else if (isGameOver) startGame();
              else jump();
            }}
            className="w-full h-auto aspect-[8/3] bg-zinc-950 rounded-xl border border-zinc-800 cursor-pointer mx-auto block"
          />

          {!isPlaying && !isGameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm rounded-2xl z-20">
              <h3 className="text-3xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-emerald-400">Prêt à courir ?</h3>
              <p className="text-zinc-400 mb-6">Appuyez sur <kbd className="bg-zinc-800 px-2 py-1 rounded text-zinc-200 font-mono">Espace</kbd> ou cliquez pour sauter.</p>
              <button 
                onClick={startGame}
                className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 px-8 rounded-xl transition-colors shadow-[0_0_15px_rgba(16,185,129,0.5)]"
              >
                Démarrer
              </button>
            </div>
          )}

          {isGameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/90 backdrop-blur-md rounded-2xl z-20">
              <h3 className="text-5xl font-black text-rose-500 mb-2 tracking-tighter">GAME OVER</h3>
              <p className="text-zinc-300 text-xl mb-6">Vous avez parcouru <span className="font-bold text-white">{score} mètres</span> !</p>
              <button 
                onClick={startGame}
                className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 px-8 rounded-xl transition-colors shadow-[0_0_15px_rgba(16,185,129,0.5)]"
              >
                Rejouer
              </button>
            </div>
          )}
        </div>

        {/* Leaderboard Area */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col h-full max-h-[400px] lg:max-h-none">
          <div className="flex items-center gap-2 mb-6">
            <Trophy className="w-6 h-6 text-amber-400" />
            <h3 className="text-xl font-bold">Classement 67</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {leaderboard.length === 0 ? (
              <p className="text-zinc-500 text-center py-8">Aucun record pour le moment.</p>
            ) : (
              leaderboard.map((user, index) => (
                <motion.div 
                  key={user.username}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex items-center justify-between p-3 rounded-xl border ${
                    index === 0 ? 'bg-amber-500/10 border-amber-500/30' : 
                    index === 1 ? 'bg-zinc-300/10 border-zinc-300/30' :
                    index === 2 ? 'bg-orange-700/10 border-orange-700/30' :
                    'bg-zinc-950/50 border-zinc-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
                      index === 0 ? 'bg-amber-500 text-zinc-950' : 
                      index === 1 ? 'bg-zinc-300 text-zinc-950' :
                      index === 2 ? 'bg-orange-700 text-zinc-50' :
                      'bg-zinc-800 text-zinc-400'
                    }`}>
                      {index + 1}
                    </div>
                    <span className={`font-medium ${user.username === username ? 'text-emerald-400 font-bold' : 'text-zinc-200'}`}>
                      {user.username}
                    </span>
                  </div>
                  <div className="font-mono font-bold text-zinc-300">
                    {user.highScore}m
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
