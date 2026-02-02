import { useEffect, useState } from "react";
import { playPurchaseSequence, resumeAudioContext } from "@/lib/audioSynthesis";

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
}

interface EnergyWave {
  id: number;
  radius: number;
  opacity: number;
}

export function PurchaseEffect({ reward, onComplete }: { reward: any; onComplete: () => void }) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [waves, setWaves] = useState<EnergyWave[]>([]);
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (!show) {
      onComplete();
      return;
    }

    // Resume audio context and play sound sequence
    resumeAudioContext();
    playPurchaseSequence();

    // Generate MANY more digital particles for epic effect
    const newParticles: Particle[] = Array.from({ length: 150 }, (_, i) => {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 3 + Math.random() * 8;
      return {
        id: i,
        x: 50,
        y: 50,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        size: 1 + Math.random() * 4,
      };
    });

    setParticles(newParticles);

    // Generate energy waves
    const newWaves: EnergyWave[] = Array.from({ length: 6 }, (_, i) => ({
      id: i,
      radius: 0,
      opacity: 1,
    }));

    setWaves(newWaves);

    // Animation loop
    let animationId: NodeJS.Timeout;
    let frame = 0;

    const animate = () => {
      frame++;

      // Update particles with more aggressive physics
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            life: p.life - 0.015,
            vy: p.vy + 0.15, // stronger gravity
            vx: p.vx * 0.98, // air resistance
          }))
          .filter((p) => p.life > 0)
      );

      // Update waves
      setWaves((prev) =>
        prev
          .map((w) => ({
            ...w,
            radius: w.radius + 4,
            opacity: Math.max(0, 1 - w.radius / 250),
          }))
          .filter((w) => w.opacity > 0)
      );

      if (frame < 200) {
        animationId = setTimeout(animate, 16);
      } else {
        setShow(false);
      }
    };

    animationId = setTimeout(animate, 16);
    return () => clearTimeout(animationId);
  }, [show, onComplete]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {/* Intense background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/40 via-transparent to-orange-500/40 blur-3xl"></div>

      {/* Scan lines effect */}
      <div className="absolute inset-0 opacity-20">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={`scanline-${i}`}
            className="absolute w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
            style={{
              top: `${i * 5}%`,
              animation: `scanline ${0.5 + i * 0.05}s ease-in-out infinite`,
            }}
          ></div>
        ))}
      </div>

      {/* Center core - EPIC version */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-64 h-64">
          {/* Outer intense glow - orange */}
          <div className="absolute -inset-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full blur-3xl opacity-80 animate-pulse"></div>

          {/* Middle glow - cyan */}
          <div className="absolute -inset-8 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full blur-2xl opacity-70 animate-pulse" style={{ animationDelay: "0.1s" }}></div>

          {/* Inner glow - bright cyan */}
          <div className="absolute -inset-4 bg-gradient-to-r from-cyan-300 to-blue-300 rounded-full blur-xl opacity-60 animate-pulse" style={{ animationDelay: "0.2s" }}></div>

          {/* Reward image container with intense glow */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-48 h-48 rounded-lg overflow-hidden border-4 border-cyan-400 shadow-2xl" style={{
              boxShadow: `0 0 40px rgba(34, 211, 238, 1), 0 0 80px rgba(34, 211, 238, 0.6), inset 0 0 40px rgba(34, 211, 238, 0.3)`,
            }}>
              {reward?.imageUrl ? (
                <img
                  src={reward.imageUrl}
                  alt={reward.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-cyan-500 to-orange-500 flex items-center justify-center text-white text-4xl font-bold">
                  {reward?.title?.[0] || "🎁"}
                </div>
              )}

              {/* Glitch effect overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-orange-400/20 animate-pulse"></div>
            </div>

            {/* Rotating border around image */}
            <div className="absolute inset-0 border-2 border-orange-400 rounded-lg animate-spin" style={{ animationDuration: "3s" }}></div>
          </div>

          {/* Pulsing center dot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 bg-cyan-300 rounded-full blur-md animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Energy waves - MORE of them */}
      {waves.map((wave) => (
        <div key={wave.id} className="absolute inset-0 flex items-center justify-center" style={{ opacity: wave.opacity }}>
          <div
            className="border-2 rounded-full"
            style={{
              width: `${wave.radius * 2}px`,
              height: `${wave.radius * 2}px`,
              borderColor: wave.id % 2 === 0 ? "rgb(34, 211, 238)" : "rgb(249, 115, 22)",
              boxShadow: wave.id % 2 === 0 
                ? `0 0 30px rgba(34, 211, 238, ${wave.opacity}), inset 0 0 30px rgba(34, 211, 238, ${wave.opacity * 0.5})`
                : `0 0 30px rgba(249, 115, 22, ${wave.opacity}), inset 0 0 30px rgba(249, 115, 22, ${wave.opacity * 0.5})`,
            }}
          ></div>
        </div>
      ))}

      {/* Intense digital particles */}
      {particles.map((particle) => {
        const colors = [
          { bg: "bg-cyan-400", shadow: "rgba(34, 211, 238, 0.8)" },
          { bg: "bg-cyan-300", shadow: "rgba(34, 211, 238, 0.8)" },
          { bg: "bg-blue-400", shadow: "rgba(59, 130, 246, 0.8)" },
          { bg: "bg-orange-400", shadow: "rgba(249, 115, 22, 0.8)" },
          { bg: "bg-red-400", shadow: "rgba(248, 113, 113, 0.8)" },
        ];
        const color = colors[Math.floor(Math.random() * colors.length)];

        return (
          <div
            key={particle.id}
            className={`absolute ${color.bg} rounded-full blur-sm`}
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              opacity: particle.life * 0.9,
              boxShadow: `0 0 ${particle.size * 3}px ${color.shadow}`,
              transform: "translate(-50%, -50%)",
            }}
          ></div>
        );
      })}

      {/* Intense light streaks */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute w-full h-2 bg-gradient-to-r from-transparent via-cyan-400 to-transparent blur-lg opacity-80 animate-pulse"></div>
        <div className="absolute w-full h-2 bg-gradient-to-r from-transparent via-orange-400 to-transparent blur-lg opacity-60 animate-pulse" style={{ animationDelay: "0.2s", transform: "rotate(45deg)" }}></div>
      </div>

      {/* Vertical light streaks */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute h-full w-2 bg-gradient-to-b from-transparent via-blue-400 to-transparent blur-lg opacity-70 animate-pulse" style={{ animationDelay: "0.1s" }}></div>
        <div className="absolute h-full w-2 bg-gradient-to-b from-transparent via-red-400 to-transparent blur-lg opacity-50 animate-pulse" style={{ animationDelay: "0.3s", transform: "rotate(45deg)" }}></div>
      </div>

      {/* Radial grid effect - ENHANCED */}
      <div className="absolute inset-0 flex items-center justify-center opacity-40">
        <svg className="w-full h-full max-w-2xl max-h-2xl animate-pulse" viewBox="0 0 400 400">
          {/* Concentric circles */}
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <circle
              key={`circle-${i}`}
              cx="200"
              cy="200"
              r={i * 40}
              fill="none"
              stroke="url(#grad1)"
              strokeWidth="2"
            />
          ))}

          {/* Radial lines */}
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = (i / 16) * Math.PI * 2;
            const x2 = 200 + Math.cos(angle) * 250;
            const y2 = 200 + Math.sin(angle) * 250;
            return (
              <line
                key={`line-${i}`}
                x1="200"
                y1="200"
                x2={x2}
                y2={y2}
                stroke="url(#grad2)"
                strokeWidth="2"
              />
            );
          })}

          <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#EA580C" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0.8" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* CSS animations */}
      <style>{`
        @keyframes scanline {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
