import { useEffect, useState } from "react";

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

export function PurchaseEffect() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [waves, setWaves] = useState<EnergyWave[]>([]);
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (!show) return;

    // Generate digital particles
    const newParticles: Particle[] = Array.from({ length: 50 }, (_, i) => {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 2 + Math.random() * 4;
      return {
        id: i,
        x: 50,
        y: 50,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        size: 2 + Math.random() * 3,
      };
    });

    setParticles(newParticles);

    // Generate energy waves
    const newWaves: EnergyWave[] = Array.from({ length: 4 }, (_, i) => ({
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

      // Update particles
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            life: p.life - 0.02,
            vy: p.vy + 0.1, // gravity
          }))
          .filter((p) => p.life > 0)
      );

      // Update waves
      setWaves((prev) =>
        prev
          .map((w) => ({
            ...w,
            radius: w.radius + 3,
            opacity: Math.max(0, 1 - w.radius / 300),
          }))
          .filter((w) => w.opacity > 0)
      );

      if (frame < 180) {
        animationId = setTimeout(animate, 16);
      } else {
        setShow(false);
      }
    };

    animationId = setTimeout(animate, 16);
    return () => clearTimeout(animationId);
  }, [show]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 via-transparent to-orange-500/20 blur-3xl"></div>

      {/* Center core - Tron style */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-40 h-40">
          {/* Inner glow - cyan */}
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full blur-3xl opacity-60 animate-pulse"></div>

          {/* Middle glow - orange */}
          <div className="absolute -inset-4 bg-gradient-to-r from-orange-400 to-red-400 rounded-full blur-2xl opacity-40 animate-pulse" style={{ animationDelay: "0.2s" }}></div>

          {/* Outer glow - cyan */}
          <div className="absolute -inset-8 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full blur-xl opacity-30 animate-pulse" style={{ animationDelay: "0.4s" }}></div>

          {/* Center digital square */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 border-2 border-cyan-400 rounded-sm animate-spin" style={{ animationDuration: "2s" }}>
              <div className="absolute inset-0 border border-orange-400 rounded-sm" style={{ transform: "rotate(45deg)" }}></div>
            </div>
          </div>

          {/* Pulsing center dot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-4 h-4 bg-cyan-300 rounded-full blur-sm animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Energy waves */}
      {waves.map((wave) => (
        <div
          key={wave.id}
          className="absolute inset-0 flex items-center justify-center"
          style={{
            opacity: wave.opacity,
          }}
        >
          <div
            className="border-2 border-cyan-400 rounded-full"
            style={{
              width: `${wave.radius * 2}px`,
              height: `${wave.radius * 2}px`,
              boxShadow: `0 0 20px rgba(34, 211, 238, ${wave.opacity * 0.8}), inset 0 0 20px rgba(34, 211, 238, ${wave.opacity * 0.4})`,
            }}
          ></div>
        </div>
      ))}

      {/* Digital particles */}
      {particles.map((particle) => {
        const colors = [
          "bg-cyan-400",
          "bg-blue-400",
          "bg-orange-400",
          "bg-red-400",
        ];
        const color = colors[Math.floor(Math.random() * colors.length)];

        return (
          <div
            key={particle.id}
            className={`absolute ${color} rounded-full blur-sm`}
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              opacity: particle.life * 0.8,
              boxShadow: `0 0 ${particle.size * 2}px currentColor`,
              transform: "translate(-50%, -50%)",
            }}
          ></div>
        );
      })}

      {/* Horizontal light streaks */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent blur-md opacity-50 animate-pulse"></div>
        <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-orange-400 to-transparent blur-md opacity-30 animate-pulse" style={{ animationDelay: "0.3s", transform: "rotate(45deg)" }}></div>
      </div>

      {/* Vertical light streaks */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute h-full w-1 bg-gradient-to-b from-transparent via-blue-400 to-transparent blur-md opacity-40 animate-pulse" style={{ animationDelay: "0.2s" }}></div>
        <div className="absolute h-full w-1 bg-gradient-to-b from-transparent via-red-400 to-transparent blur-md opacity-30 animate-pulse" style={{ animationDelay: "0.4s", transform: "rotate(45deg)" }}></div>
      </div>

      {/* Radial grid effect */}
      <div className="absolute inset-0 flex items-center justify-center opacity-30">
        <svg className="w-96 h-96 animate-pulse" viewBox="0 0 400 400">
          {/* Concentric circles */}
          {[1, 2, 3, 4, 5].map((i) => (
            <circle
              key={`circle-${i}`}
              cx="200"
              cy="200"
              r={i * 40}
              fill="none"
              stroke="url(#grad1)"
              strokeWidth="1"
            />
          ))}

          {/* Radial lines */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i / 12) * Math.PI * 2;
            const x2 = 200 + Math.cos(angle) * 200;
            const y2 = 200 + Math.sin(angle) * 200;
            return (
              <line
                key={`line-${i}`}
                x1="200"
                y1="200"
                x2={x2}
                y2={y2}
                stroke="url(#grad2)"
                strokeWidth="1"
              />
            );
          })}

          <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#EA580C" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0.6" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}
