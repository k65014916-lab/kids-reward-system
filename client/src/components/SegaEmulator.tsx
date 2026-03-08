'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { X, Clock, Coins as CoinsIcon } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/_core/hooks/useAuth";

interface SegaEmulatorProps {
  onClose: () => void;
  romUrl?: string;
  romId?: number;
  sessionId?: number;
}

interface SegaBannerProps {
  onPlay: (romUrl: string, romId: number) => void;
}

export function SegaEmulator({ onClose, romUrl, romId, sessionId }: SegaEmulatorProps) {
  console.log('[SegaEmulator] Component rendered with:', { romUrl, romId, sessionId });
  const [isLandscape, setIsLandscape] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
  const [floatingJoystickPos, setFloatingJoystickPos] = useState<{ x: number; y: number } | null>(null);
  const [isJoystickActive, setIsJoystickActive] = useState(false);
  const joystickStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const emulatorRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const joystickRef = useRef<HTMLDivElement>(null);
  const floatingJoystickRef = useRef<HTMLDivElement>(null);
  const activeKeysRef = useRef<Set<string>>(new Set());
  const joystickTouchIdRef = useRef<number | null>(null);
  const lastDirectionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  const startSessionMutation = trpc.sega.startSession.useMutation();
  const endSessionMutation = trpc.sega.endSession.useMutation();

  useEffect(() => {
    const checkOrientation = () => {
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isMobile) {
        setIsLandscape(window.innerWidth > window.innerHeight);
      } else {
        // Desktop always considered landscape
        setIsLandscape(true);
      }
    };
    
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  useEffect(() => {
    if (!romUrl) return;

    const loadEmulator = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Start session if sessionId provided
        if (sessionId) {
          await startSessionMutation.mutateAsync({ sessionId });
        }
        
        // Encode only the filename part of the URL to handle spaces and special characters
        const urlParts = romUrl.split('/');
        const filename = urlParts[urlParts.length - 1];
        const encodedFilename = encodeURIComponent(decodeURIComponent(filename));
        const encodedRomUrl = [...urlParts.slice(0, -1), encodedFilename].join('/');
        console.log('[SegaEmulator] Loading ROM:', romUrl);
        console.log('[SegaEmulator] Encoded ROM URL:', encodedRomUrl);
        const { Nostalgist } = await import('nostalgist');
        
        console.log('[SegaEmulator] Launching Nostalgist...');
        const nostalgist = await Nostalgist.launch({
          core: 'genesis_plus_gx',
          rom: encodedRomUrl,
          element: canvasRef.current!,
        });
        
        console.log('[SegaEmulator] Emulator launched successfully');
        emulatorRef.current = nostalgist;
        // Remove loading state immediately - game is playable
        setIsLoading(false);
      } catch (err: any) {
        console.error('[SegaEmulator] Error:', err);
        const errorMsg = err?.message || 'Failed to load emulator';
        setError(errorMsg);
        setIsLoading(false);
        toast.error(`Failed to load game: ${errorMsg}`);
      }
    };

    loadEmulator();

    return () => {
      if (emulatorRef.current) {
        emulatorRef.current.exit();
        emulatorRef.current = null;
      }
    };
  }, [romUrl, sessionId]);

  // Timer for game session
  useEffect(() => {
    if (timeRemaining !== null && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev === null || prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeRemaining]);

  const handleTimeUp = async () => {
    toast.info("Time's up! Game session ended.");
    if (sessionId) {
      await endSessionMutation.mutateAsync({ sessionId });
    }
    onClose();
  };

  // Map buttons to keyboard keys for Nostalgist/RetroArch
  // Based on RetroArch default mapping:
  // RetroPad A=X, B=Z, Y=A, X=S, L=Q, R=W
  // Genesis 6-button: A/B/C (bottom row), X/Y/Z (top row)
  const buttonKeyMap: Record<string, string> = {
    up: 'ArrowUp',
    down: 'ArrowDown',
    left: 'ArrowLeft',
    right: 'ArrowRight',
    a: 'a', // Genesis A (Low Punch) -> RetroPad Y -> A key (swapped with C)
    b: 'z', // Genesis B (Block) -> RetroPad B -> Z key
    c: 'x', // Genesis C (Low Kick) -> RetroPad A -> X key (swapped with A)
    x: 'q', // Genesis X (High Punch) -> RetroPad L -> Q key (swapped with Y)
    y: 's', // Genesis Y (Run) -> RetroPad X -> S key (swapped with X)
    z: 'w', // Genesis Z (High Kick) -> RetroPad R -> W key
    start: 'Enter',
    mode: 'Shift',
  };

  const handleButtonPress = (button: string, isPressed: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const key = buttonKeyMap[button];
    if (!key) return;

    // Create and dispatch keyboard event to the canvas
    const eventType = isPressed ? 'keydown' : 'keyup';
    const event = new KeyboardEvent(eventType, {
      key: key,
      code: key.length === 1 ? `Key${key.toUpperCase()}` : key,
      bubbles: true,
      cancelable: true,
    });
    
    canvas.dispatchEvent(event);
    console.log(`[Controller] ${button} ${isPressed ? 'pressed' : 'released'} -> ${key}`);
  };

  // Optimized direction update - instant key switching without React state delays
  const updateDirectionKeys = (normX: number, normY: number) => {
    const threshold = 0.2; // Low threshold for fast response
    const newKeys = new Set<string>();
    
    // Support all 8 directions (4 cardinal + 4 diagonal)
    if (normY < -threshold) newKeys.add('up');
    if (normY > threshold) newKeys.add('down');
    if (normX < -threshold) newKeys.add('left');
    if (normX > threshold) newKeys.add('right');
    
    // Instant release of old keys and press of new keys
    // Release first, then press - critical for fighting games
    const toRelease: string[] = [];
    const toPress: string[] = [];
    
    activeKeysRef.current.forEach(key => {
      if (!newKeys.has(key)) toRelease.push(key);
    });
    newKeys.forEach(key => {
      if (!activeKeysRef.current.has(key)) toPress.push(key);
    });
    
    // Execute all releases immediately
    for (const key of toRelease) {
      handleButtonPress(key, false);
    }
    // Execute all presses immediately
    for (const key of toPress) {
      handleButtonPress(key, true);
    }
    
    activeKeysRef.current = newKeys;
    lastDirectionRef.current = { x: normX, y: normY };
  };

  const handleJoystickMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!joystickRef.current) return;
    e.preventDefault();
    
    const touch = e.touches[0];
    const rect = joystickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const radius = rect.width / 2;
    
    let x = touch.clientX - centerX;
    let y = touch.clientY - centerY;
    
    const distance = Math.sqrt(x * x + y * y);
    if (distance > radius) {
      const angle = Math.atan2(y, x);
      x = Math.cos(angle) * radius;
      y = Math.sin(angle) * radius;
    }
    
    const normX = x / radius;
    const normY = y / radius;
    
    setJoystickPos({ x: normX, y: normY });
    updateDirectionKeys(normX, normY);
  };
  
  const handleJoystickEnd = (e: React.TouchEvent) => {
    // Only end if our tracked touch was released
    if (joystickTouchIdRef.current !== null) {
      let found = false;
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === joystickTouchIdRef.current) {
          found = true;
          break;
        }
      }
      if (found) return; // Our touch is still active
    }
    
    setJoystickPos({ x: 0, y: 0 });
    setFloatingJoystickPos(null);
    setIsJoystickActive(false);
    joystickStartPosRef.current = null;
    joystickTouchIdRef.current = null;
    lastDirectionRef.current = { x: 0, y: 0 };
    
    // Release all active keys immediately
    activeKeysRef.current.forEach(key => {
      handleButtonPress(key, false);
    });
    activeKeysRef.current.clear();
  };

  const handleFloatingJoystickStart = (e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    joystickTouchIdRef.current = touch.identifier;
    const startPos = { x: touch.clientX, y: touch.clientY };
    joystickStartPosRef.current = startPos;
    setFloatingJoystickPos(startPos);
    setIsJoystickActive(true);
  };

  const handleFloatingJoystickMove = (e: React.TouchEvent) => {
    e.preventDefault();
    if (!joystickStartPosRef.current) return;
    
    // Find our tracked touch among all touches
    let touch: React.Touch | null = null;
    if (joystickTouchIdRef.current !== null) {
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === joystickTouchIdRef.current) {
          touch = e.touches[i];
          break;
        }
      }
    }
    if (!touch) touch = e.touches[0];
    if (!touch) return;
    
    const startPos = joystickStartPosRef.current;
    const radius = 50; // Smaller radius = faster response to direction changes
    
    let x = touch.clientX - startPos.x;
    let y = touch.clientY - startPos.y;
    
    const distance = Math.sqrt(x * x + y * y);
    
    // Allow the joystick center to drift if finger moves far away
    // This prevents "sticking" when making large sweeping motions
    if (distance > radius * 2) {
      const angle = Math.atan2(y, x);
      const newCenterX = touch.clientX - Math.cos(angle) * radius;
      const newCenterY = touch.clientY - Math.sin(angle) * radius;
      joystickStartPosRef.current = { x: newCenterX, y: newCenterY };
      x = touch.clientX - newCenterX;
      y = touch.clientY - newCenterY;
    }
    
    // Clamp to radius
    if (distance > radius) {
      const angle = Math.atan2(y, x);
      x = Math.cos(angle) * radius;
      y = Math.sin(angle) * radius;
    }
    
    const normX = x / radius;
    const normY = y / radius;
    
    // Update visual position without delay
    setJoystickPos({ x: normX, y: normY });
    setFloatingJoystickPos({ x: joystickStartPosRef.current.x + x, y: joystickStartPosRef.current.y + y });
    
    // Update direction keys immediately
    updateDirectionKeys(normX, normY);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isLandscape) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
        <div className="text-center space-y-4 p-8">
          <div className="text-6xl">📱</div>
          <h2 className="text-2xl font-bold text-primary">Rotate Your Device</h2>
          <p className="text-muted-foreground">
            Please rotate your device to landscape mode to play
          </p>
          <Button onClick={onClose} variant="outline">
            <X className="w-4 h-4 mr-2" />
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black flex flex-col">
        {/* Game Container */}
        <div className="flex-1 relative bg-black overflow-hidden">
          {/* Close button - top right corner */}
          <Button onClick={onClose} variant="ghost" size="icon" className="absolute top-4 right-4 z-40 hover:bg-gray-800/50">
            <X className="w-5 h-5" />
          </Button>

          {/* Timer - top left corner */}
          {timeRemaining !== null && (
            <div className="absolute top-4 left-4 z-40 flex items-center gap-2 text-primary bg-black/50 px-3 py-2 rounded">
              <Clock className="w-4 h-4" />
              <span className="font-mono text-sm">{formatTime(timeRemaining)}</span>
            </div>
          )}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-40">
              <div className="text-center space-y-4">
                <div className="animate-spin text-4xl">⚙️</div>
                <p className="text-primary">Loading game...</p>
              </div>
            </div>
          )}
          
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-40">
              <div className="text-center space-y-4 p-8">
                <div className="text-4xl">❌</div>
                <p className="text-red-500">{error}</p>
                <Button onClick={onClose} variant="outline">
                  Close
                </Button>
              </div>
            </div>
          )}
          
          <canvas
            ref={canvasRef}
            className="w-full h-full"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>

        {/* Floating Joystick Area - Left Half of Screen */}
        {window.innerWidth < 1024 && (
          <div
            className="absolute bottom-0 left-0 w-1/2 h-full pointer-events-auto select-none"
            style={{ touchAction: 'none' }}
            onTouchStart={handleFloatingJoystickStart}
            onTouchMove={handleFloatingJoystickMove}
            onTouchEnd={handleJoystickEnd}
            onTouchCancel={handleJoystickEnd}
            onContextMenu={(e) => e.preventDefault()}
          >
            {/* Idle state - barely visible circle */}
            {!isJoystickActive && (
              <div className="absolute bottom-12 left-8 w-32 h-32 rounded-full border-2 border-white/5 bg-white/1" />
            )}

            {/* Floating Joystick - appears at touch position */}
            {isJoystickActive && floatingJoystickPos && (
              <div
                ref={floatingJoystickRef}
                className="absolute w-32 h-32 rounded-full border-3 border-white/15 bg-white/3 pointer-events-none"
                style={{
                  left: `${floatingJoystickPos.x - 64}px`,
                  top: `${floatingJoystickPos.y - 64}px`,
                  transition: 'none',
                }}
              >
                {/* Center circle - base */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white/30 rounded-full" />
                
                {/* Moving button - follows finger movement */}
                <div
                  className="absolute w-12 h-12 rounded-full bg-white/25 border-2 border-white/50"
                  style={{
                    left: `calc(50% + ${joystickPos.x * 30}px - 24px)`,
                    top: `calc(50% + ${joystickPos.y * 30}px - 24px)`,
                    transition: 'none',
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* Action Buttons (Right Side) - Only on mobile */}
        {window.innerWidth < 1024 && (
          <div className="absolute bottom-0 right-0 w-1/2 h-48 pointer-events-auto select-none" onContextMenu={(e) => e.preventDefault()}>
            <div className="relative w-full h-full">
              {/* Top Row: X Y Z */}
              <div className="absolute top-4 right-4 flex gap-3">
                <button
                  onTouchStart={() => handleButtonPress('x', true)}
                  onTouchEnd={() => handleButtonPress('x', false)}
                  className="w-16 h-16 bg-blue-500/10 hover:bg-blue-500/17 rounded-full border-3 border-white/13 flex items-center justify-center text-white font-bold text-lg transition-all select-none"
                >
                  X
                </button>
                <button
                  onTouchStart={() => handleButtonPress('y', true)}
                  onTouchEnd={() => handleButtonPress('y', false)}
                  className="w-16 h-16 bg-green-500/10 hover:bg-green-500/17 rounded-full border-3 border-white/13 flex items-center justify-center text-white font-bold text-lg transition-all select-none"
                >
                  Y
                </button>
                <button
                  onTouchStart={() => handleButtonPress('z', true)}
                  onTouchEnd={() => handleButtonPress('z', false)}
                  className="w-16 h-16 bg-purple-500/10 hover:bg-purple-500/17 rounded-full border-3 border-white/13 flex items-center justify-center text-white font-bold text-lg transition-all select-none"
                >
                  Z
                </button>
              </div>
              
              {/* Bottom Row: A B C */}
              <div className="absolute bottom-4 right-4 flex gap-3">
                <button
                  onTouchStart={() => handleButtonPress('a', true)}
                  onTouchEnd={() => handleButtonPress('a', false)}
                  className="w-16 h-16 bg-red-500/10 hover:bg-red-500/17 rounded-full border-3 border-white/13 flex items-center justify-center text-white font-bold text-lg transition-all select-none"
                >
                  A
                </button>
                <button
                  onTouchStart={() => handleButtonPress('b', true)}
                  onTouchEnd={() => handleButtonPress('b', false)}
                  className="w-16 h-16 bg-yellow-500/10 hover:bg-yellow-500/17 rounded-full border-3 border-white/13 flex items-center justify-center text-white font-bold text-lg transition-all select-none"
                >
                  B
                </button>
                <button
                  onTouchStart={() => handleButtonPress('c', true)}
                  onTouchEnd={() => handleButtonPress('c', false)}
                  className="w-16 h-16 bg-orange-500/10 hover:bg-orange-500/17 rounded-full border-3 border-white/13 flex items-center justify-center text-white font-bold text-lg transition-all select-none"
                >
                  C
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Center Buttons: START and MODE */}
        {window.innerWidth < 1024 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-6 pointer-events-auto select-none" onContextMenu={(e) => e.preventDefault()}>
            <button
              onTouchStart={() => handleButtonPress('start', true)}
              onTouchEnd={() => handleButtonPress('start', false)}
              className="px-8 py-3 bg-gray-600/8 hover:bg-gray-600/13 rounded-lg border-3 border-white/10 text-white font-bold text-sm transition-all select-none"
            >
              START
            </button>
            <button
              onTouchStart={() => handleButtonPress('mode', true)}
              onTouchEnd={() => handleButtonPress('mode', false)}
              className="px-8 py-3 bg-gray-600/8 hover:bg-gray-600/13 rounded-lg border-3 border-white/10 text-white font-bold text-sm transition-all select-none"
            >
              MODE
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export function SegaBanner({ onPlay }: SegaBannerProps) {
  const { user } = useAuth();
  const [showGameLibrary, setShowGameLibrary] = useState(false);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [selectedRom, setSelectedRom] = useState<any>(null);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const { data: roms, isLoading } = trpc.sega.listRoms.useQuery();
  const { data: childrenList } = trpc.child.list.useQuery();
  const utils = trpc.useUtils();
  
  const isParent = user?.status === 'parent' || user?.role === 'admin';
  const purchaseSessionMutation = trpc.sega.purchaseSession.useMutation({
    onSuccess: (session) => {
      utils.child.list.invalidate();
      setShowPurchaseDialog(false);
      setShowGameLibrary(false);
      toast.success(`Game session purchased! ${durationMinutes} minutes of playtime.`);
      if (selectedRom) {
        onPlay(selectedRom.romUrl, selectedRom.id);
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handlePlayClick = () => {
    setShowGameLibrary(true);
  };

  const handleRomSelect = (rom: any) => {
    console.log('[SegaBanner] ROM selected:', rom);
    setSelectedRom(rom);
    if (isParent) {
      setShowGameLibrary(false);
      toast.success(`Launching ${rom.title}...`);
      onPlay(rom.romUrl, rom.id);
    } else {
      setShowPurchaseDialog(true);
    }
  };

  const handlePurchase = () => {
    if (!selectedRom) return;
    purchaseSessionMutation.mutate({
      romId: selectedRom.id,
      durationMinutes,
    });
  };

  const child = childrenList?.[0];
  const coinsCost = Math.ceil(durationMinutes / 10);

  return (
    <>
      <div className="w-full pixel-border bg-gradient-to-r from-blue-900/30 to-purple-900/30 p-4 md:p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-500 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="text-4xl md:text-5xl">🎮</div>
            <div>
              <h3 className="text-lg md:text-2xl font-bold text-primary pixel-font">
                SEGA GENESIS
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground">
                Classic 16-bit gaming experience
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end gap-2">
            <Button
              onClick={handlePlayClick}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold pixel-border px-6 md:px-8 py-4 md:py-6 text-sm md:text-base"
            >
              ▶ PLAY SEGA
            </Button>
            <p className="text-xs text-muted-foreground">
              {isParent ? 'Free play for parents' : '1 coin per 10 minutes'} • Rotate to landscape
            </p>
          </div>
        </div>
      </div>

      <Dialog open={showGameLibrary} onOpenChange={setShowGameLibrary}>
        <DialogContent className="pixel-border max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">🎮 GAME LIBRARY</DialogTitle>
          </DialogHeader>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin text-4xl">🎮</div>
            </div>
          ) : roms && roms.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {roms.map((rom: any) => (
                <Card
                  key={rom.id}
                  className="pixel-border cursor-pointer hover:border-primary transition-colors"
                  onClick={() => handleRomSelect(rom)}
                >
                  <CardHeader>
                    <CardTitle className="text-lg">{rom.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {rom.coverImageUrl && (
                      <img
                        src={rom.coverImageUrl}
                        alt={rom.title}
                        className="w-full h-32 object-cover rounded pixel-border"
                      />
                    )}
                    {rom.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {rom.description}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No games available yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Ask your parents to add games to the library
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
        <DialogContent className="pixel-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              🎮 PURCHASE GAME SESSION
            </DialogTitle>
          </DialogHeader>

          {selectedRom && (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-lg font-bold">{selectedRom.title}</h3>
                {selectedRom.coverImageUrl && (
                  <img
                    src={selectedRom.coverImageUrl}
                    alt={selectedRom.title}
                    className="w-full h-32 object-cover rounded pixel-border mt-2"
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Play Time (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                  min={1}
                  max={120}
                  className="pixel-border"
                />
              </div>

              <div className="bg-muted p-4 rounded pixel-border space-y-2">
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span className="font-bold">{durationMinutes} minutes</span>
                </div>
                <div className="flex justify-between">
                  <span>Cost:</span>
                  <span className="font-bold flex items-center gap-1">
                    <CoinsIcon className="w-4 h-4" />
                    {coinsCost} coins
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2">
                  <span>Your Balance:</span>
                  <span className="font-bold flex items-center gap-1">
                    <CoinsIcon className="w-4 h-4" />
                    {child?.coinBalance || 0} coins
                  </span>
                </div>
              </div>

              {child && child.coinBalance < coinsCost && (
                <p className="text-red-500 text-sm text-center">
                  ⚠️ Not enough coins! Complete more tasks to earn coins.
                </p>
              )}
            </div>
          )}

          <DialogFooter className="flex flex-col md:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setShowPurchaseDialog(false)}
              className="pixel-border w-full md:w-auto"
            >
              CANCEL
            </Button>
            <Button
              onClick={handlePurchase}
              disabled={!child || child.coinBalance < coinsCost || purchaseSessionMutation.isPending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold pixel-border w-full md:w-auto"
            >
              PURCHASE
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
