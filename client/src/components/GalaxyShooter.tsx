import { useEffect, useRef, useState, useCallback } from "react";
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
  const gameOverRef = useRef<boolean>(false);
  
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
    // Draw shield effect if active
    if (player.hasShield) {
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(player.x + player.width / 2, player.y + player.height / 2, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(34, 211, 238, 0.2)";
      ctx.fill();
    }

    ctx.fillStyle = player.hasDoubleShot ? "#facc15" : "#84cc16"; // Yellow if double shot, else lime green
    // Main body
    ctx.fillRect(player.x + 15, player.y, 10, 30);
    // Wings
    ctx.fillRect(player.x, player.y + 15, 40, 10);
    // Cockpit
    ctx.fillStyle = "#22d3ee"; // Cyan
    ctx.fillRect(player.x + 17, player.y + 5, 6, 8);
    // Engine flames
    ctx.fillStyle = player.hasSlowdown ? "#a855f7" : "#f97316"; // Purple if slowdown, else orange
    ctx.fillRect(player.x + 17, player.y + 32, 6, 5 + Math.random() * 3);
  }, []);

  // Draw pixel art enemy
  const drawEnemy = useCallback((ctx: CanvasRenderingContext2D, enemy: Enemy, isSlowed: boolean) => {
    const colors = ["#ec4899", "#f43f5e", "#a855f7"]; // Magenta, Red, Purple
    ctx.fillStyle = isSlowed ? "#6b7280" : colors[enemy.type % colors.length]; // Gray if slowed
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

  // Draw power-up
  const drawPowerUp = useCallback((ctx: CanvasRenderingContext2D, powerUp: PowerUp) => {
    const color = POWERUP_COLORS[powerUp.type];
    
    // Outer glow
    ctx.fillStyle = color + "40";
    ctx.beginPath();
    ctx.arc(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, 18, 0, Math.PI * 2);
    ctx.fill();
    
    // Main circle
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Icon
    ctx.fillStyle = "#0a1628";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const icons = { shield: "🛡", doubleShot: "⚡", slowdown: "⏱" };
    ctx.fillText(icons[powerUp.type], powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2);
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

  // Spawn power-up
  const spawnPowerUp = useCallback((width: number) => {
    const types: PowerUp["type"][] = ["shield", "doubleShot", "slowdown"];
    const powerUp: PowerUp = {
      x: Math.random() * (width - 30),
      y: -30,
      width: 30,
      height: 30,
      type: types[Math.floor(Math.random() * types.length)],
      speed: 2,
    };
    powerUpsRef.current.push(powerUp);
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
    const now = Date.now();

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

    // Update power-up states
    const player = playerRef.current;
    if (player.hasShield && now > player.shieldEndTime) {
      player.hasShield = false;
    }
    if (player.hasDoubleShot && now > player.doubleShotEndTime) {
      player.hasDoubleShot = false;
    }
    if (player.hasSlowdown && now > player.slowdownEndTime) {
      player.hasSlowdown = false;
    }

    // Update player position based on keys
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
    const shootInterval = player.hasDoubleShot ? 150 : 200;
    if (now - lastShotRef.current > shootInterval) {
      if (player.hasDoubleShot) {
        // Double shot - two bullets
        bulletsRef.current.push({
          x: player.x + 5,
          y: player.y,
          width: 4,
          height: 12,
        });
        bulletsRef.current.push({
          x: player.x + player.width - 9,
          y: player.y,
          width: 4,
          height: 12,
        });
      } else {
        // Single shot
        bulletsRef.current.push({
          x: player.x + player.width / 2 - 2,
          y: player.y,
          width: 4,
          height: 12,
        });
      }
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

    // Spawn power-ups (rare)
    if (Math.random() < 0.003) {
      spawnPowerUp(width);
    }

    // Update and draw power-ups
    powerUpsRef.current = powerUpsRef.current.filter((powerUp) => {
      powerUp.y += powerUp.speed;
      
      // Check collision with player
      if (checkCollision(powerUp, player)) {
        // Apply power-up
        switch (powerUp.type) {
          case "shield":
            player.hasShield = true;
            player.shieldEndTime = now + POWERUP_DURATION;
            break;
          case "doubleShot":
            player.hasDoubleShot = true;
            player.doubleShotEndTime = now + POWERUP_DURATION;
            break;
          case "slowdown":
            player.hasSlowdown = true;
            player.slowdownEndTime = now + POWERUP_DURATION;
            break;
        }
        return false;
      }

      if (powerUp.y > height) {
        return false;
      }

      drawPowerUp(ctx, powerUp);
      return true;
    });

    // Update and draw enemies
    let gameOver = false;
    const slowdownMultiplier = player.hasSlowdown ? 0.3 : 1;
    
    enemiesRef.current = enemiesRef.current.filter((enemy) => {
      enemy.y += enemy.speed * slowdownMultiplier;
      
      // Check collision with player
      if (checkCollision(enemy, player)) {
        if (player.hasShield) {
          // Shield absorbs hit
          player.hasShield = false;
          player.shieldEndTime = 0;
          scoreRef.current += 25; // Bonus for shield block
          setGameState((prev) => ({ ...prev, score: scoreRef.current }));
          return false;
        } else {
          gameOver = true;
          return false;
        }
      }

      // Check collision with bullets
      for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
        if (checkCollision(enemy, bulletsRef.current[i])) {
          bulletsRef.current.splice(i, 1);
          scoreRef.current += 10;
          killsRef.current += 1;
          setGameState((prev) => ({ ...prev, score: scoreRef.current, kills: killsRef.current }));
          return false;
        }
      }

      if (enemy.y > height) {
        return false;
      }

      drawEnemy(ctx, enemy, player.hasSlowdown);
      return true;
    });

    // Draw player
    drawPlayer(ctx, player);

    // Draw score
    ctx.fillStyle = "#84cc16";
    ctx.font = "bold 16px 'Press Start 2P', monospace";
    ctx.textAlign = "left";
    ctx.fillText(`SCORE: ${scoreRef.current}`, 10, 25);

    // Draw kills count
    ctx.fillStyle = "#ef4444";
    ctx.fillText(`KILLS: ${killsRef.current}`, 10, 50);

    // Draw coins earned indicator
    const coinsEarned = Math.floor(scoreRef.current / 500);
    ctx.fillStyle = "#facc15";
    ctx.fillText(`+${coinsEarned} COINS`, 10, 75);

    // Draw active power-up indicators
    let indicatorY = 100;
    if (player.hasShield) {
      const remaining = Math.ceil((player.shieldEndTime - now) / 1000);
      ctx.fillStyle = POWERUP_COLORS.shield;
      ctx.fillText(`🛡 ${remaining}s`, 10, indicatorY);
      indicatorY += 25;
    }
    if (player.hasDoubleShot) {
      const remaining = Math.ceil((player.doubleShotEndTime - now) / 1000);
      ctx.fillStyle = POWERUP_COLORS.doubleShot;
      ctx.fillText(`⚡ ${remaining}s`, 10, indicatorY);
      indicatorY += 25;
    }
    if (player.hasSlowdown) {
      const remaining = Math.ceil((player.slowdownEndTime - now) / 1000);
      ctx.fillStyle = POWERUP_COLORS.slowdown;
      ctx.fillText(`⏱ ${remaining}s`, 10, indicatorY);
    }

    if (gameOver && !gameOverRef.current) {
      gameOverRef.current = true;
      const finalCoins = Math.floor(scoreRef.current / 500);
      setGameState((prev) => ({
        ...prev,
        isPlaying: false,
        isGameOver: true,
        coinsEarned: finalCoins,
        kills: killsRef.current,
        highScore: Math.max(prev.highScore, scoreRef.current),
      }));
      onGameEnd(scoreRef.current, finalCoins);
      return;
    }
    
    if (gameOverRef.current) {
      return;
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [checkCollision, drawBullet, drawEnemy, drawPlayer, drawPowerUp, onGameEnd, spawnEnemy, spawnPowerUp]);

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
      hasShield: false,
      hasDoubleShot: false,
      hasSlowdown: false,
      shieldEndTime: 0,
      doubleShotEndTime: 0,
      slowdownEndTime: 0,
    };
    bulletsRef.current = [];
    enemiesRef.current = [];
    powerUpsRef.current = [];
    scoreRef.current = 0;
    killsRef.current = 0;
    gameOverRef.current = false;
    initStars(width, height);

    setGameState((prev) => ({
      ...prev,
      score: 0,
      isPlaying: true,
      isGameOver: false,
      coinsEarned: 0,
      kills: 0,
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
          <p className="text-xs text-accent mb-4 flex items-center gap-1">
            <Coins className="w-4 h-4" /> 1 coin per 500 points
          </p>
          
          {/* Power-up legend */}
          <div className="flex gap-4 mb-4 text-xs">
            <span className="flex items-center gap-1" style={{ color: POWERUP_COLORS.shield }}>
              <Shield className="w-4 h-4" /> Shield
            </span>
            <span className="flex items-center gap-1" style={{ color: POWERUP_COLORS.doubleShot }}>
              <Zap className="w-4 h-4" /> Double
            </span>
            <span className="flex items-center gap-1" style={{ color: POWERUP_COLORS.slowdown }}>
              <Clock className="w-4 h-4" /> Slow
            </span>
          </div>
          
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
          <p className="text-lg text-red-500 mb-4 flex items-center gap-2">
            💀 Kills: {gameState.kills}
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
      
      <div className="relative p-6 pb-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="text-4xl flex-shrink-0">🚀</div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg md:text-2xl text-primary font-bold leading-tight">
              GALAXY SHOOTER
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Earn coins while having fun!
            </p>
            <div className="flex gap-2 mt-2 text-xs flex-wrap">
              <span style={{ color: POWERUP_COLORS.shield }}>🛡</span>
              <span style={{ color: POWERUP_COLORS.doubleShot }}>⚡</span>
              <span style={{ color: POWERUP_COLORS.slowdown }}>⏱</span>
              <span className="text-muted-foreground">Power-ups!</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto justify-center md:justify-end">
          {highScore > 0 && (
            <div className="text-center flex-shrink-0">
              <p className="text-xs text-muted-foreground">HIGH SCORE</p>
              <p className="text-lg text-yellow-500 flex items-center gap-1 justify-center">
                <Trophy className="w-4 h-4" />
                {highScore}
              </p>
            </div>
          )}
          <Button size="lg" className="gap-2 animate-pulse flex-shrink-0">
            <Play className="w-5 h-5" />
            PLAY
          </Button>
        </div>
      </div>
      
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <p className="text-xs text-accent flex items-center gap-1 justify-center">
          <Coins className="w-3 h-3" /> 1 coin per 500 points
        </p>
      </div>
    </div>
  );
}
