import { useRef, useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Coins, Trophy, Play, X, Shield, Zap, Clock } from "lucide-react";

interface GameState {
  score: number;
  isPlaying: boolean;
  isGameOver: boolean;
  highScore: number;
  coinsEarned: number;
  kills: number;
}

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  hasShield: boolean;
  hasDoubleShot: boolean;
  hasSlowdown: boolean;
  shieldEndTime: number;
  doubleShotEndTime: number;
  slowdownEndTime: number;
}

interface Bullet {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Enemy {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  type: number;
}

interface Star {
  x: number;
  y: number;
  speed: number;
  size: number;
}

interface PowerUp {
  x: number;
  y: number;
  width: number;
  height: number;
  type: "shield" | "doubleShot" | "slowdown";
  speed: number;
}

interface GalaxyShooterProps {
  onGameEnd: (score: number, coinsEarned: number) => void;
  highScore: number;
}

const POWERUP_DURATION = 8000; // 8 seconds
const POWERUP_COLORS = {
  shield: "#22d3ee", // Cyan
  doubleShot: "#facc15", // Yellow
  slowdown: "#a855f7", // Purple
};

export function GalaxyShooter({ onGameEnd, highScore: initialHighScore }: GalaxyShooterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number | null>(null);
  const lastShotRef = useRef<number>(0);
  const touchStartRef = useRef<number | null>(null);
  
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    isPlaying: false,
    isGameOver: false,
    highScore: initialHighScore,
    coinsEarned: 0,
    kills: 0,
  });

  const playerRef = useRef<Player>({ 
    x: 0, y: 0, width: 40, height: 40,
    hasShield: false, hasDoubleShot: false, hasSlowdown: false,
    shieldEndTime: 0, doubleShotEndTime: 0, slowdownEndTime: 0
  });
  const bulletsRef = useRef<Bullet[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const starsRef = useRef<Star[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const keysRef = useRef<Set<string>>(new Set());
  const scoreRef = useRef<number>(0);
  const killsRef = useRef<number>(0);

  // Initialize stars
  const initStars = useCallback((width: number, height: number) => {
    const stars: Star[] = [];
    for (let i = 0; i < 100; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: Math.random() * 0.5 + 0.2,
        size: Math.random() * 1.5,
      });
    }
    starsRef.current = stars;
  }, []);

  // Draw stars
  const drawStars = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    starsRef.current.forEach((star) => {
      ctx.fillRect(star.x, star.y, star.size, star.size);
      star.y += star.speed;
      if (star.y > height) {
        star.y = -5;
        star.x = Math.random() * width;
      }
    });
  }, []);

  // Initialize game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;

    initStars(width, height);
    playerRef.current.x = width / 2 - 20;
    playerRef.current.y = height - 60;
  }, [initStars]);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState.isPlaying) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.error("Failed to get 2D context from canvas");
      return;
    }

    // Set canvas size to match container - use device pixel ratio for mobile
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    if (rect.width > 0 && rect.height > 0) {
      // For mobile, use smaller canvas to avoid memory issues
      const isMobile = window.innerWidth < 768;
      const maxWidth = isMobile ? 400 : 800;
      const maxHeight = isMobile ? 300 : 600;
      
      canvas.width = Math.min(maxWidth, rect.width) * dpr;
      canvas.height = Math.min(maxHeight, rect.height) * dpr;
      
      // Scale context for high DPI displays
      if (dpr > 1) {
        ctx.scale(dpr, dpr);
      }
    }

    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    const gameLoop = () => {
      // Clear canvas
      ctx.fillStyle = "#0a0e27";
      ctx.fillRect(0, 0, width, height);

      // Draw stars
      drawStars(ctx, width, height);

      // Player movement
      const player = playerRef.current;
      if (keysRef.current.has("ArrowLeft") || keysRef.current.has("a")) {
        player.x = Math.max(0, player.x - 7);
      }
      if (keysRef.current.has("ArrowRight") || keysRef.current.has("d")) {
        player.x = Math.min(width - player.width, player.x + 7);
      }

      // Draw player
      ctx.fillStyle = "#00ff00";
      ctx.fillRect(player.x, player.y, player.width, player.height);

      // Draw shield if active
      if (player.hasShield && Date.now() < player.shieldEndTime) {
        ctx.strokeStyle = POWERUP_COLORS.shield;
        ctx.lineWidth = 2;
        ctx.strokeRect(player.x - 5, player.y - 5, player.width + 10, player.height + 10);
      }

      // Shooting
      const now = Date.now();
      if (keysRef.current.has(" ") && now - lastShotRef.current > 300) {
        const bulletX = player.x + player.width / 2 - 2;
        const bulletY = player.y;

        if (player.hasDoubleShot && now < player.doubleShotEndTime) {
          bulletsRef.current.push({ x: bulletX - 8, y: bulletY, width: 4, height: 10 });
          bulletsRef.current.push({ x: bulletX + 8, y: bulletY, width: 4, height: 10 });
        } else {
          bulletsRef.current.push({ x: bulletX, y: bulletY, width: 4, height: 10 });
        }
        lastShotRef.current = now;
      }

      // Draw and update bullets
      ctx.fillStyle = "#ffff00";
      bulletsRef.current = bulletsRef.current.filter((bullet) => {
        bullet.y -= 8;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        return bullet.y > 0;
      });

      // Spawn enemies
      if (Math.random() < 0.02) {
        const enemyX = Math.random() * (width - 30);
        const speed = Math.random() * 1 + 1;
        enemiesRef.current.push({
          x: enemyX,
          y: -30,
          width: 30,
          height: 30,
          speed: speed,
          type: Math.random() > 0.7 ? 1 : 0, // 30% chance for strong enemy
        });
      }

      // Draw and update enemies
      enemiesRef.current = enemiesRef.current.filter((enemy) => {
        enemy.y += enemy.speed;
        ctx.fillStyle = enemy.type === 1 ? "#ff6600" : "#ff0000";
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);

        // Check collision with player
        if (
          enemy.x < player.x + player.width &&
          enemy.x + enemy.width > player.x &&
          enemy.y < player.y + player.height &&
          enemy.y + enemy.height > player.y
        ) {
          if (player.hasShield && now < player.shieldEndTime) {
            player.hasShield = false;
            return false;
          } else {
            setGameState((prev) => ({
              ...prev,
              isPlaying: false,
              isGameOver: true,
              coinsEarned: Math.floor(scoreRef.current / 500),
            }));
            onGameEnd(scoreRef.current, Math.floor(scoreRef.current / 500));
          }
        }

        return enemy.y < height;
      });

      // Check bullet-enemy collisions
      bulletsRef.current = bulletsRef.current.filter((bullet) => {
        let hit = false;
        enemiesRef.current = enemiesRef.current.filter((enemy) => {
          if (
            bullet.x < enemy.x + enemy.width &&
            bullet.x + bullet.width > enemy.x &&
            bullet.y < enemy.y + enemy.height &&
            bullet.y + bullet.height > enemy.y
          ) {
            hit = true;
            scoreRef.current += enemy.type === 1 ? 50 : 10;
            killsRef.current += 1;

            // 20% chance to spawn power-up
            if (Math.random() < 0.2) {
              const powerUpType = Math.random();
              let type: "shield" | "doubleShot" | "slowdown";
              if (powerUpType < 0.33) type = "shield";
              else if (powerUpType < 0.66) type = "doubleShot";
              else type = "slowdown";

              powerUpsRef.current.push({
                x: enemy.x,
                y: enemy.y,
                width: 15,
                height: 15,
                type: type,
                speed: 2,
              });
            }

            return false;
          }
          return true;
        });
        return !hit;
      });

      // Draw and update power-ups
      powerUpsRef.current = powerUpsRef.current.filter((powerUp) => {
        powerUp.y += powerUp.speed;
        ctx.fillStyle = POWERUP_COLORS[powerUp.type];
        ctx.fillRect(powerUp.x, powerUp.y, powerUp.width, powerUp.height);

        // Check collision with player
        if (
          powerUp.x < player.x + player.width &&
          powerUp.x + powerUp.width > player.x &&
          powerUp.y < player.y + player.height &&
          powerUp.y + powerUp.height > player.y
        ) {
          if (powerUp.type === "shield") {
            player.hasShield = true;
            player.shieldEndTime = now + POWERUP_DURATION;
          } else if (powerUp.type === "doubleShot") {
            player.hasDoubleShot = true;
            player.doubleShotEndTime = now + POWERUP_DURATION;
          } else if (powerUp.type === "slowdown") {
            player.hasSlowdown = true;
            player.slowdownEndTime = now + POWERUP_DURATION;
          }
          return false;
        }

        return powerUp.y < height;
      });

      // Update score
      setGameState((prev) => ({
        ...prev,
        score: scoreRef.current,
        kills: killsRef.current,
      }));

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    // Keyboard controls
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };

    // Touch controls
    const handleTouchStart = (e: TouchEvent) => {
      touchStartRef.current = e.touches[0].clientX;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartRef.current === null) return;
      const touchX = e.touches[0].clientX;
      const diff = touchX - touchStartRef.current;

      if (diff < -10) {
        keysRef.current.add("ArrowLeft");
        keysRef.current.delete("ArrowRight");
      } else if (diff > 10) {
        keysRef.current.add("ArrowRight");
        keysRef.current.delete("ArrowLeft");
      }
    };

    const handleTouchEnd = () => {
      keysRef.current.delete("ArrowLeft");
      keysRef.current.delete("ArrowRight");
      touchStartRef.current = null;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    canvas.addEventListener("touchstart", handleTouchStart);
    canvas.addEventListener("touchmove", handleTouchMove);
    canvas.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchend", handleTouchEnd);
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState.isPlaying, drawStars, onGameEnd]);

  const handlePlay = () => {
    scoreRef.current = 0;
    killsRef.current = 0;
    bulletsRef.current = [];
    enemiesRef.current = [];
    powerUpsRef.current = [];
    keysRef.current.clear();
    setGameState((prev) => ({
      ...prev,
      isPlaying: true,
      isGameOver: false,
      score: 0,
      coinsEarned: 0,
      kills: 0,
    }));
  };

  const handleGameOver = () => {
    setGameState((prev) => ({
      ...prev,
      isPlaying: false,
      highScore: Math.max(prev.highScore, prev.score),
    }));
  };

  if (gameState.isPlaying) {
    return (
      <div className="relative w-full h-full">
        <canvas
          ref={canvasRef}
          className="w-full h-full bg-black block"
          style={{ maxWidth: '100%', maxHeight: '100%' }}
        />
        <div className="absolute top-4 left-4 text-primary text-lg font-bold">
          SCORE: {gameState.score}
        </div>
        <div className="absolute top-4 right-4 text-yellow-500 text-lg font-bold">
          KILLS: {gameState.kills}
        </div>
      </div>
    );
  }

  if (gameState.isGameOver) {
    return (
      <div className="relative w-full h-full bg-black flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-4xl text-primary font-bold">GAME OVER</h2>
          <p className="text-2xl text-yellow-500">SCORE: {gameState.score}</p>
          <p className="text-xl text-accent">COINS EARNED: {gameState.coinsEarned}</p>
          <Button size="lg" onClick={handlePlay} className="gap-2 animate-pulse">
            <Play className="w-5 h-5" />
            PLAY AGAIN
          </Button>
        </div>
      </div>
    );
  }

  return null;
}

// Game Banner Component
interface GameBannerProps {
  onPlay: () => void;
  highScore: number;
}

export function GameBanner({ onPlay, highScore }: GameBannerProps) {
  return (
    <div 
      className="relative w-full pixel-border bg-gradient-to-r from-purple-900/50 via-blue-900/50 to-cyan-900/50 rounded-lg overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform"
      onClick={onPlay}
    >
      {/* Animated stars background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>
      
      {/* Mobile optimized layout */}
      <div className="relative p-2 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-4">
        {/* Left section - Title and description */}
        <div className="flex items-start gap-2 md:gap-4 w-full md:w-auto">
          <div className="text-2xl md:text-4xl flex-shrink-0">🚀</div>
          <div className="flex-1 md:flex-none min-w-0">
            <h3 className="text-sm md:text-2xl text-primary font-bold leading-tight">
              GALAXY SHOOTER
            </h3>
            <p className="text-[10px] md:text-xs text-muted-foreground leading-tight">
              Earn coins while having fun!
            </p>
            <div className="flex gap-1 md:gap-2 mt-0.5 md:mt-1 text-[8px] md:text-xs flex-wrap">
              <span style={{ color: POWERUP_COLORS.shield }}>🛡</span>
              <span style={{ color: POWERUP_COLORS.doubleShot }}>⚡</span>
              <span style={{ color: POWERUP_COLORS.slowdown }}>⏱</span>
              <span className="text-muted-foreground">Power-ups!</span>
            </div>
          </div>
        </div>
        
        {/* Right section - Score and Play button */}
        <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto justify-between md:justify-end flex-shrink-0">
          {highScore > 0 && (
            <div className="text-center">
              <p className="text-[9px] md:text-xs text-muted-foreground leading-tight">HIGH SCORE</p>
              <p className="text-xs md:text-lg text-yellow-500 flex items-center gap-0.5 md:gap-1 leading-tight justify-center">
                <Trophy className="w-3 h-3 md:w-4 md:h-4" />
                {highScore}
              </p>
            </div>
          )}
          <Button size="sm" onClick={onPlay} className="gap-1 md:gap-2 animate-pulse flex-shrink-0 text-xs md:text-base">
            <Play className="w-3 h-3 md:w-5 md:h-5" />
            <span className="hidden md:inline">PLAY</span>
            <span className="md:hidden">▶</span>
          </Button>
        </div>
      </div>
      
      {/* Coin info - moved inside main container */}
      <div className="relative px-2 md:px-6 pb-1 md:pb-2">
        <p className="text-[8px] md:text-xs text-accent flex items-center gap-0.5 md:gap-1 leading-tight">
          <Coins className="w-2.5 h-2.5 md:w-3 md:h-3" /> 1 coin per 500 points
        </p>
      </div>
    </div>
  );
}
