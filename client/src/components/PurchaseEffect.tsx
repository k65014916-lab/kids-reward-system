import { useEffect, useState } from "react";
import { playPurchaseSequence, resumeAudioContext } from "@/lib/audioSynthesis";
import { playCustomSound } from "@/lib/customSoundPlayer";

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

interface Lightning {
  id: number;
  angle: number;
  length: number;
  opacity: number;
  color: "cyan" | "orange";
}

export function PurchaseEffect({ reward, onComplete }: { reward: any; onComplete: () => void }) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [waves, setWaves] = useState<EnergyWave[]>([]);
  const [lightnings, setLightnings] = useState<Lightning[]>([]);
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (!show) {
      onComplete();
      return;
    }

    // Resume audio context and play sound sequence
    resumeAudioContext();
    if (reward?.customSoundUrl) {
      playCustomSound(reward.customSoundUrl);
    } else {
      playPurchaseSequence();
    }

    // Generate digital particles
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

    // Generate initial lightning bolts
    const newLightnings: Lightning[] = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      angle: (i / 8) * Math.PI * 2,
      length: 200 + Math.random() * 100,
      opacity: 1,
      color: i % 2 === 0 ? "cyan" : "orange",
    }));

    setLightnings(newLightnings);

    // Animation loop
    let animationId: NodeJS.Timeout;
    let frame = 0;

    const animate = () => {
      frame++;

      // Update particles
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            life: p.life - 0.015,
            vy: p.vy + 0.15,
            vx: p.vx * 0.98,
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

      // Update lightning bolts - flicker effect
      setLightnings((prev) =>
        prev.map((l) => ({
          ...l,
          opacity: Math.random() > 0.3 ? 1 : 0.3,
          length: l.length + (Math.random() - 0.5) * 20,
        }))
      );

      // Add new lightning bolts periodically
      if (frame % 15 === 0 && frame < 180) {
        setLightnings((prev) => [
          ...prev,
          {
            id: frame,
            angle: Math.random() * Math.PI * 2,
            length: 200 + Math.random() * 100,
            opacity: 1,
            color: Math.random() > 0.5 ? "cyan" : "orange",
          },
        ]);
      }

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

      {/* Energy waves */}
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

      {/* Neon lightning bolts */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg className="w-full h-full" viewBox="0 0 400 400" style={{ filter: "drop-shadow(0 0 20px rgba(34, 211, 238, 0.8))" }}>
          {lightnings.map((lightning) => {
            const startX = 200;
            const startY = 200;
            const endX = 200 + Math.cos(lightning.angle) * lightning.length;
            const endY = 200 + Math.sin(lightning.angle) * lightning.length;

            // Generate jagged lightning path
            const points = [{ x: startX, y: startY }];
            let currentX = startX;
            let currentY = startY;
            const segments = 10;
            const segmentLength = lightning.length / segments;

            for (let i = 1; i < segments; i++) {
              const t = i / segments;
              const baseX = startX + (endX - startX) * t;
              const baseY = startY + (endY - startY) * t;
              const offsetX = (Math.random() - 0.5) * 30;
              const offsetY = (Math.random() - 0.5) * 30;
              points.push({ x: baseX + offsetX, y: baseY + offsetY });
            }
            points.push({ x: endX, y: endY });

            const pathData = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

            return (
              <path
                key={lightning.id}
                d={pathData}
                stroke={lightning.color === "cyan" ? "#06B6D4" : "#EA580C"}
                strokeWidth="3"
                fill="none"
                opacity={lightning.opacity}
                style={{
                  filter: `drop-shadow(0 0 10px ${lightning.color === "cyan" ? "rgba(34, 211, 238, 0.8)" : "rgba(234, 88, 12, 0.8)"})`,
                }}
              />
            );
          })}
        </svg>
      </div>

      {/* Center content - Image + Text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex flex-col items-center gap-4">
          {/* Reward image with neon glow */}
          {reward?.imageUrl && (
            <div className="relative w-48 h-48 rounded-lg overflow-hidden border-4 border-cyan-400 animate-pulse" style={{
              boxShadow: `0 0 40px rgba(34, 211, 238, 1), 0 0 80px rgba(34, 211, 238, 0.6), inset 0 0 40px rgba(34, 211, 238, 0.3)`,
            }}>
              <img
                src={reward.imageUrl}
                alt={reward.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Congratulations text */}
          <div className="relative">
            {/* Text glow background */}
            <div className="absolute inset-0 blur-3xl bg-gradient-to-r from-cyan-500 via-orange-500 to-cyan-500 opacity-60 animate-pulse"></div>

            {/* Main text */}
            <div
              className="relative text-center text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-cyan-400 to-orange-400 animate-pulse"
              style={{
                textShadow: `
                  0 0 20px rgba(34, 211, 238, 0.8),
                  0 0 40px rgba(34, 211, 238, 0.6),
                  0 0 60px rgba(249, 115, 22, 0.6),
                  0 0 80px rgba(249, 115, 22, 0.4)
                `,
                letterSpacing: "0.1em",
              }}
            >
              ПОЗДРАВЛЯЮ!
            </div>

            {/* Pulsing border around text */}
            <div
              className="absolute -inset-8 border-2 border-cyan-400 rounded-lg animate-pulse"
              style={{
                boxShadow: `0 0 30px rgba(34, 211, 238, 0.8), inset 0 0 30px rgba(34, 211, 238, 0.4)`,
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Digital particles */}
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

      {/* Radial grid effect */}
      <div className="absolute inset-0 flex items-center justify-center opacity-30">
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
