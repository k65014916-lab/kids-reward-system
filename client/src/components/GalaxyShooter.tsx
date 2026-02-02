import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Coins, Trophy, Play, X } from "lucide-react";

interface GameState {
  score: number;
  isPlaying: boolean;
  isGameOver: boolean;
  highScore: number;
  coinsEarned: number;
}

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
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

interface GalaxyShooterProps {
  onGameEnd: (score: number, coinsEarned: number) => void;
  highScore: number;
}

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
  });

  const playerRef = useRef<Player>({ x: 0, y: 0, width: 40, height: 40 });
  const bulletsRef = useRef<Bullet[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const starsRef = useRef<Star[]>([]);
  const keysRef = useRef<Set<string>>(new Set());
  const scoreRef = useRef<number>(0);

  // Initialize stars
  const initStars = useCallback((width: number, height: number) => {
    const stars: Star[] = [];
    for (let i = 0; i < 50; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 1 + Math.random() * 2,
        size: 1 + Math.random() * 2,
      });
    }
    starsRef.current = stars;
  }, []);

  // Draw pixel art player ship
  const drawPlayer = useCallback((ctx: CanvasRenderingContext2D, player: Player) => {
    ctx.fillStyle = "#84cc16"; // Lime green
    // Main body
    ctx.fillRect(player.x + 15, player.y, 10, 30);
    // Wings
    ctx.fillRect(player.x, player.y + 15, 40, 10);
    // Cockpit
    ctx.fillStyle = "#22d3ee"; // Cyan
    ctx.fillRect(player.x + 17, player.y + 5, 6, 8);
    // Engine flames
    ctx.fillStyle = "#f97316"; // Orange
    ctx.fillRect(player.x + 17, player.y + 32, 6, 5 + Math.random() * 3);
  }, []);

  // Draw pixel art enemy
  const drawEnemy = useCallback((ctx: CanvasRenderingContext2D, enemy: Enemy) => {
    const colors = ["#ec4899", "#f43f5e", "#a855f7"]; // Magenta, Red, Purple
    ctx.fillStyle = colors[enemy.type % colors.length];
    // Main body
    ctx.fillRect(enemy.x + 10, enemy.y + 5, 20, 25);
    // Wings
    ctx.fillRect(enemy.x, enemy.y + 10, 40, 8);
    // Eyes
    ctx.fillStyle = "#facc15"; // Yellow
    ctx.fillRect(enemy.x + 14, enemy.y + 12, 4, 4);
    ctx.fillRect(enemy.x + 22, enemy.y + 12, 4, 4);
  }, []);

  // Draw bullet
  const drawBullet = useCallback((ctx: CanvasRenderingContext2D, bullet: Bullet) => {
    ctx.fillStyle = "#facc15"; // Yellow
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    // Glow effect
    ctx.fillStyle = "rgba(250, 204, 21, 0.5)";
    ctx.fillRect(bullet.x - 1, bullet.y, bullet.width + 2, bullet.height);
  }, []);

  // Spawn enemy
  const spawnEnemy = useCallback((width: number) => {
    const enemy: Enemy = {
      x: Math.random() * (width - 40),
      y: -40,
      width: 40,
      height: 30,
      speed: 2 + Math.random() * 2 + scoreRef.current / 1000,
      type: Math.floor(Math.random() * 3),
    };
    enemiesRef.current.push(enemy);
  }, []);

  // Check collision
  const checkCollision = useCallback((a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) => {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }, []);

  // Game loop
  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.fillStyle = "#0a1628";
    ctx.fillRect(0, 0, width, height);

    // Draw and update stars
    ctx.fillStyle = "#ffffff";
    starsRef.current.forEach((star) => {
      ctx.fillRect(star.x, star.y, star.size, star.size);
      star.y += star.speed;
      if (star.y > height) {
        star.y = 0;
        star.x = Math.random() * width;
      }
    });

    // Update player position based on keys
    const player = playerRef.current;
    const speed = 6;
    if (keysRef.current.has("ArrowLeft") || keysRef.current.has("a")) {
      player.x = Math.max(0, player.x - speed);
    }
    if (keysRef.current.has("ArrowRight") || keysRef.current.has("d")) {
      player.x = Math.min(width - player.width, player.x + speed);
    }
    if (keysRef.current.has("ArrowUp") || keysRef.current.has("w")) {
      player.y = Math.max(0, player.y - speed);
    }
    if (keysRef.current.has("ArrowDown") || keysRef.current.has("s")) {
      player.y = Math.min(height - player.height, player.y + speed);
    }

    // Auto-shoot
    const now = Date.now();
    if (now - lastShotRef.current > 200) {
      bulletsRef.current.push({
        x: player.x + player.width / 2 - 2,
        y: player.y,
        width: 4,
        height: 12,
      });
      lastShotRef.current = now;
    }

    // Update and draw bullets
    bulletsRef.current = bulletsRef.current.filter((bullet) => {
      bullet.y -= 10;
      if (bullet.y < -bullet.height) return false;
      drawBullet(ctx, bullet);
      return true;
    });

    // Spawn enemies
    if (Math.random() < 0.02 + scoreRef.current / 10000) {
      spawnEnemy(width);
    }

    // Update and draw enemies
    let gameOver = false;
    enemiesRef.current = enemiesRef.current.filter((enemy) => {
      enemy.y += enemy.speed;
      
      // Check collision with player
      if (checkCollision(enemy, player)) {
        gameOver = true;
        return false;
      }

      // Check collision with bullets
      for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
        if (checkCollision(enemy, bulletsRef.current[i])) {
          bulletsRef.current.splice(i, 1);
          scoreRef.current += 10;
          setGameState((prev) => ({ ...prev, score: scoreRef.current }));
          return false;
        }
      }

      if (enemy.y > height) {
        return false;
      }

      drawEnemy(ctx, enemy);
      return true;
    });

    // Draw player
    drawPlayer(ctx, player);

    // Draw score
    ctx.fillStyle = "#84cc16";
    ctx.font = "bold 16px 'Press Start 2P', monospace";
    ctx.fillText(`SCORE: ${scoreRef.current}`, 10, 25);

    // Draw coins earned indicator
    const coinsEarned = Math.floor(scoreRef.current / 500);
    ctx.fillStyle = "#facc15";
    ctx.fillText(`+${coinsEarned} COINS`, 10, 50);

    if (gameOver) {
      const finalCoins = Math.floor(scoreRef.current / 500);
      setGameState((prev) => ({
        ...prev,
        isPlaying: false,
        isGameOver: true,
        coinsEarned: finalCoins,
        highScore: Math.max(prev.highScore, scoreRef.current),
      }));
      onGameEnd(scoreRef.current, finalCoins);
      return;
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [checkCollision, drawBullet, drawEnemy, drawPlayer, onGameEnd, spawnEnemy]);

  // Start game
  const startGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;

    // Reset game state
    playerRef.current = {
      x: width / 2 - 20,
      y: height - 60,
      width: 40,
      height: 40,
    };
    bulletsRef.current = [];
    enemiesRef.current = [];
    scoreRef.current = 0;
    initStars(width, height);

    setGameState((prev) => ({
      ...prev,
      score: 0,
      isPlaying: true,
      isGameOver: false,
      coinsEarned: 0,
    }));

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameLoop, initStars]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key.toLowerCase());
      if (e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Handle touch input for mobile
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      touchStartRef.current = touch.clientX;
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (!gameState.isPlaying) return;
      
      const touch = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const x = touch.clientX - rect.left;
      
      playerRef.current.x = Math.max(0, Math.min(canvas.width - playerRef.current.width, x - playerRef.current.width / 2));
    };

    canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchmove", handleTouchMove);
    };
  }, [gameState.isPlaying]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, []);

  // Resize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const container = canvas.parentElement;
    if (!container) return;

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  return (
    <div className="relative w-full h-full min-h-[400px] bg-background rounded-lg overflow-hidden pixel-border">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ touchAction: "none" }}
      />

      {/* Start Screen */}
      {!gameState.isPlaying && !gameState.isGameOver && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm">
          <h2 className="text-2xl md:text-3xl text-primary mb-4 text-center">
            🚀 GALAXY SHOOTER
          </h2>
          <p className="text-muted-foreground text-sm mb-2 text-center px-4">
            Destroy enemies to earn coins!
          </p>
          <p className="text-xs text-accent mb-6 flex items-center gap-1">
            <Coins className="w-4 h-4" /> 1 coin per 500 points
          </p>
          {gameState.highScore > 0 && (
            <p className="text-sm text-muted-foreground mb-4 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              High Score: {gameState.highScore}
            </p>
          )}
          <Button onClick={startGame} size="lg" className="gap-2">
            <Play className="w-5 h-5" />
            PLAY
          </Button>
          <p className="text-xs text-muted-foreground mt-4 text-center px-4">
            Use arrow keys or WASD to move
            <br />
            Touch and drag on mobile
          </p>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState.isGameOver && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm">
          <h2 className="text-2xl md:text-3xl text-destructive mb-4">
            GAME OVER
          </h2>
          <p className="text-xl text-foreground mb-2">
            Score: {gameState.score}
          </p>
          {gameState.score >= gameState.highScore && gameState.score > 0 && (
            <p className="text-sm text-yellow-500 mb-2 flex items-center gap-1">
              <Trophy className="w-4 h-4" /> NEW HIGH SCORE!
            </p>
          )}
          <p className="text-lg text-accent mb-6 flex items-center gap-2">
            <Coins className="w-5 h-5" />
            +{gameState.coinsEarned} COINS EARNED
          </p>
          <Button onClick={startGame} size="lg" className="gap-2">
            <Play className="w-5 h-5" />
            PLAY AGAIN
          </Button>
        </div>
      )}
    </div>
  );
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
      
      <div className="relative p-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="text-4xl">🚀</div>
          <div>
            <h3 className="text-xl md:text-2xl text-primary font-bold">
              GALAXY SHOOTER
            </h3>
            <p className="text-xs text-muted-foreground">
              Earn coins while having fun!
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {highScore > 0 && (
            <div className="text-center">
              <p className="text-xs text-muted-foreground">HIGH SCORE</p>
              <p className="text-lg text-yellow-500 flex items-center gap-1">
                <Trophy className="w-4 h-4" />
                {highScore}
              </p>
            </div>
          )}
          <Button size="lg" className="gap-2 animate-pulse">
            <Play className="w-5 h-5" />
            PLAY
          </Button>
        </div>
      </div>
      
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
        <p className="text-xs text-accent flex items-center gap-1">
          <Coins className="w-3 h-3" /> 1 coin per 500 points
        </p>
      </div>
    </div>
  );
}
