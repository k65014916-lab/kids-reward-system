import { useCallback, useEffect, useRef, useState } from "react";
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
  onPlay?: () => void;
}

const POWERUP_DURATION = 8000; // 8 seconds
const POWERUP_COLORS = {
  shield: "#22d3ee", // Cyan
  doubleShot: "#facc15", // Yellow
  slowdown: "#a855f7", // Purple
};

export function GalaxyShooter({ onGameEnd, highScore: initialHighScore, onPlay: onPlayCallback }: GalaxyShooterProps) {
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
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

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

  const handlePlay = useCallback(() => {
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
  }, []);

  // Auto-start game when component mounts
  const autoStartRef = useRef(false);
  useEffect(() => {
    if (!autoStartRef.current) {
      autoStartRef.current = true;
      handlePlay();
    }
  }, [handlePlay]);

  if (gameState.isPlaying) {
    return (
      <div className="relative w-full h-full" style={{ minHeight: '100%' }}>
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="w-full h-full bg-black block"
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
    <div className="w-full bg-gradient-to-b from-purple-900/30 to-blue-900/30 rounded-lg pixel-border p-6 md:p-8 space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h2 className="text-2xl md:text-4xl font-bold text-primary">
            GALAXY SHOOTER
          </h2>
          <p className="text-muted-foreground">
            Destroy enemies and earn coins!
          </p>
        </div>
        <Trophy className="w-12 h-12 md:w-16 md:h-16 text-yellow-500 opacity-50" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-black/50 rounded p-3 text-center">
          <div className="text-sm text-muted-foreground">HIGH SCORE</div>
          <div className="text-2xl font-bold text-yellow-500">{highScore}</div>
        </div>
        <div className="bg-black/50 rounded p-3 text-center">
          <div className="text-sm text-muted-foreground">COINS/500 POINTS</div>
          <div className="text-2xl font-bold text-accent">1:500</div>
        </div>
      </div>

      <div className="bg-black/50 rounded p-4 space-y-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          <span>Shield: Protects from 1 hit</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-yellow-400" />
          <span>Double Shot: Fire 2 bullets</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-purple-400" />
          <span>Slowdown: Enemies move slower</span>
        </div>
      </div>

      <Button 
        size="lg" 
        onClick={onPlay}
        className="w-full gap-2 text-lg animate-pulse"
      >
        <Play className="w-6 h-6" />
        PLAY
      </Button>
    </div>
  );
}
