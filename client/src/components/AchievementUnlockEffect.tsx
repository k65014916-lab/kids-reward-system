import { useEffect, useState } from "react";
import { playAchievementSequence, resumeAudioContext } from "@/lib/audioSynthesis";

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: "gold" | "silver";
}

interface Star {
  id: number;
  angle: number;
  distance: number;
  rotation: number;
}

interface Lightning {
  id: number;
  angle: number;
  length: number;
  opacity: number;
}

interface Confetti {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  life: number;
  size: number;
  color: string;
}

export function AchievementUnlockEffect({ 
  achievement, 
  onComplete 
}: { 
  achievement?: { title?: string; icon?: string };
  onComplete: () => void;
}) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [stars, setStars] = useState<Star[]>([]);
  const [lightnings, setLightnings] = useState<Lightning[]>([]);
  const [confetti, setConfetti] = useState<Confetti[]>([]);
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (!show) {
      onComplete();
      return;
    }

    // Resume audio context and play celebratory sound sequence
    resumeAudioContext();
    playAchievementSequence();

    // Generate gold and silver particles
    const newParticles: Particle[] = Array.from({ length: 200 }, (_, i) => {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 4 + Math.random() * 10;
      return {
        id: i,
        x: 50,
        y: 50,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        size: 1.5 + Math.random() * 5,
        color: Math.random() > 0.5 ? "gold" : "silver",
      };
    });

    setParticles(newParticles);

    // Generate rotating stars
    const newStars: Star[] = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      angle: (i / 12) * Math.PI * 2,
      distance: 80 + Math.random() * 40,
      rotation: 0,
    }));

    setStars(newStars);

    // Generate star-burst lightning pattern (reduced to 8, thicker)
    const newLightnings: Lightning[] = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      angle: (i / 8) * Math.PI * 2,
      length: 280 + Math.random() * 120,
      opacity: 1,
    }));

    setLightnings(newLightnings);

    // Generate colorful confetti
    const confettiColors = ["#FF1744", "#00BCD4", "#4CAF50", "#FF69B4", "#FFD700", "#FF6B35", "#9C27B0", "#FF9800"];
    const newConfetti: Confetti[] = Array.from({ length: 120 }, (_, i) => {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 5 + Math.random() * 12;
      return {
        id: i,
        x: 50,
        y: 50,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 20,
        life: 1,
        size: 4 + Math.random() * 8,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      };
    });

    setConfetti(newConfetti);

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
            life: p.life - 0.012,
            vy: p.vy + 0.12,
            vx: p.vx * 0.99,
          }))
          .filter((p) => p.life > 0)
      );

      // Update stars - rotating and expanding
      setStars((prev) =>
        prev.map((s) => ({
          ...s,
          rotation: s.rotation + 8,
          distance: Math.min(s.distance + 2, 150),
        }))
      );

      // Update lightning bolts - flicker with intensity
      setLightnings((prev) =>
        prev.map((l) => ({
          ...l,
          opacity: Math.random() > 0.15 ? 1 : 0.15,
          length: l.length + (Math.random() - 0.5) * 35,
        }))
      );

      // Update confetti
      setConfetti((prev) =>
        prev
          .map((c) => ({
            ...c,
            x: c.x + c.vx,
            y: c.y + c.vy,
            life: c.life - 0.01,
            vy: c.vy + 0.2,
            vx: c.vx * 0.98,
            rotation: c.rotation + c.rotationSpeed,
          }))
          .filter((c) => c.life > 0)
      );

      // Add new particles periodically
      if (frame % 10 === 0 && frame < 220) {
        setParticles((prev) => [
          ...prev,
          {
            id: frame,
            x: 50,
            y: 50,
            vx: (Math.random() - 0.5) * 12,
            vy: (Math.random() - 0.5) * 12,
            life: 1,
            size: 1.5 + Math.random() * 5,
            color: Math.random() > 0.5 ? "gold" : "silver",
          },
        ]);
      }

      // Add new confetti periodically
      if (frame % 8 === 0 && frame < 200) {
        const confettiColors = ["#FF1744", "#00BCD4", "#4CAF50", "#FF69B4", "#FFD700", "#FF6B35", "#9C27B0", "#FF9800"];
        const angle = Math.random() * Math.PI * 2;
        const speed = 6 + Math.random() * 14;
        setConfetti((prev) => [
          ...prev,
          {
            id: frame + 1000,
            x: 50,
            y: 50,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 25,
            life: 1,
            size: 4 + Math.random() * 8,
            color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
          },
        ]);
      }

      if (frame < 240) {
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
      {/* Intense gold/silver background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/40 via-transparent to-gray-300/40 blur-3xl"></div>

      {/* Scan lines effect */}
      <div className="absolute inset-0 opacity-20">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={`scanline-${i}`}
            className="absolute w-full h-0.5 bg-gradient-to-r from-transparent via-yellow-300 to-transparent"
            style={{
              top: `${i * 5}%`,
              animation: `scanline ${0.5 + i * 0.05}s ease-in-out infinite`,
            }}
          ></div>
        ))}
      </div>

      {/* Star-burst lightning pattern */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg className="w-full h-full" viewBox="0 0 400 400" style={{ filter: "drop-shadow(0 0 30px rgba(250, 204, 21, 0.8))" }}>
          {lightnings.map((lightning) => {
            const startX = 200;
            const startY = 200;
            const endX = 200 + Math.cos(lightning.angle) * lightning.length;
            const endY = 200 + Math.sin(lightning.angle) * lightning.length;

            // Generate jagged lightning path
            const points = [{ x: startX, y: startY }];
            const segments = 14;
            const segmentLength = lightning.length / segments;

            for (let i = 1; i < segments; i++) {
              const t = i / segments;
              const baseX = startX + (endX - startX) * t;
              const baseY = startY + (endY - startY) * t;
              const offsetX = (Math.random() - 0.5) * 50;
              const offsetY = (Math.random() - 0.5) * 50;
              points.push({ x: baseX + offsetX, y: baseY + offsetY });
            }
            points.push({ x: endX, y: endY });

            const pathData = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

            return (
              <g key={lightning.id}>
                {/* Outer glow */}
                <path
                  d={pathData}
                  stroke="#FBBF24"
                  strokeWidth="8"
                  fill="none"
                  opacity={lightning.opacity * 0.4}
                  style={{
                    filter: `blur(4px) drop-shadow(0 0 20px rgba(250, 204, 21, 0.8))`,
                  }}
                />
                {/* Main bolt */}
                <path
                  d={pathData}
                  stroke="#FBBF24"
                  strokeWidth="6"
                  fill="none"
                  opacity={lightning.opacity}
                  style={{
                    filter: `drop-shadow(0 0 20px rgba(250, 204, 21, 1))`,
                  }}
                />
                {/* Inner bright core */}
                <path
                  d={pathData}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  fill="none"
                  opacity={lightning.opacity * 0.8}
                  style={{
                    filter: `drop-shadow(0 0 10px rgba(255, 255, 255, 0.8))`,
                  }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Rotating stars around center */}
      <div className="absolute inset-0 flex items-center justify-center">
        {stars.map((star) => {
          const x = 50 + (Math.cos(star.angle) * star.distance) / 100;
          const y = 50 + (Math.sin(star.angle) * star.distance) / 100;

          return (
            <div
              key={star.id}
              className="absolute"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                transform: `translate(-50%, -50%) rotate(${star.rotation}deg)`,
              }}
            >
              <div className="relative w-8 h-8">
                {/* Gold star */}
                <svg className="w-full h-full" viewBox="0 0 24 24" fill="#FBBF24" style={{ filter: "drop-shadow(0 0 8px rgba(250, 204, 21, 0.8))" }}>
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
            </div>
          );
        })}
      </div>

      {/* Center content - Achievement badge + text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex flex-col items-center gap-6">
          {/* Achievement icon/badge */}
          <div className="relative w-32 h-32 rounded-full border-4 border-yellow-400 bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center animate-pulse" style={{
            boxShadow: `0 0 50px rgba(250, 204, 21, 1), 0 0 100px rgba(250, 204, 21, 0.6), inset 0 0 50px rgba(250, 204, 21, 0.3)`,
          }}>
            {achievement?.icon ? (
              <img src={achievement.icon} alt="achievement" className="w-24 h-24 object-contain" />
            ) : (
              <div className="text-6xl">🏆</div>
            )}
          </div>

          {/* Achievement title */}
          {achievement?.title && (
            <div className="relative text-center">
              <div className="text-2xl font-bold text-yellow-300" style={{
                textShadow: `0 0 20px rgba(250, 204, 21, 0.8), 0 0 40px rgba(250, 204, 21, 0.6)`,
              }}>
                {achievement.title}
              </div>
            </div>
          )}

          {/* Achievement unlock text */}
          <div className="relative">
            {/* Text glow background */}
            <div className="absolute inset-0 blur-3xl bg-gradient-to-r from-yellow-400 via-yellow-300 to-gray-300 opacity-60 animate-pulse"></div>

            {/* Main text */}
            <div
              className="relative text-center text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-400 to-gray-200 animate-pulse"
              style={{
                textShadow: `
                  0 0 20px rgba(250, 204, 21, 0.8),
                  0 0 40px rgba(250, 204, 21, 0.6),
                  0 0 60px rgba(217, 119, 6, 0.6),
                  0 0 80px rgba(217, 119, 6, 0.4)
                `,
                letterSpacing: "0.1em",
              }}
            >
              НОВОЕ ДОСТИЖЕНИЕ!
            </div>

            {/* Pulsing border around text */}
            <div
              className="absolute -inset-8 border-2 border-yellow-400 rounded-lg animate-pulse"
              style={{
                boxShadow: `0 0 30px rgba(250, 204, 21, 0.8), inset 0 0 30px rgba(250, 204, 21, 0.4)`,
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Colorful confetti */}
      {confetti.map((c) => (
        <div
          key={c.id}
          className="absolute"
          style={{
            left: `${c.x}%`,
            top: `${c.y}%`,
            width: `${c.size}px`,
            height: `${c.size}px`,
            opacity: c.life * 0.95,
            transform: `translate(-50%, -50%) rotate(${c.rotation}deg)`,
            backgroundColor: c.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "0%",
            boxShadow: `0 0 ${c.size * 2}px ${c.color}`,
          }}
        ></div>
      ))}

      {/* Gold and silver particles */}
      {particles.map((particle) => {
        const color = particle.color === "gold" 
          ? { bg: "bg-yellow-400", shadow: "rgba(250, 204, 21, 0.9)" }
          : { bg: "bg-gray-300", shadow: "rgba(209, 213, 219, 0.9)" };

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
              boxShadow: `0 0 ${particle.size * 4}px ${color.shadow}`,
              transform: "translate(-50%, -50%)",
            }}
          ></div>
        );
      })}

      {/* Intense light streaks - gold */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute w-full h-2 bg-gradient-to-r from-transparent via-yellow-400 to-transparent blur-lg opacity-80 animate-pulse"></div>
        <div className="absolute w-full h-2 bg-gradient-to-r from-transparent via-gray-300 to-transparent blur-lg opacity-60 animate-pulse" style={{ animationDelay: "0.2s", transform: "rotate(45deg)" }}></div>
      </div>

      {/* Vertical light streaks - gold */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute h-full w-2 bg-gradient-to-b from-transparent via-yellow-300 to-transparent blur-lg opacity-70 animate-pulse" style={{ animationDelay: "0.1s" }}></div>
        <div className="absolute h-full w-2 bg-gradient-to-b from-transparent via-gray-400 to-transparent blur-lg opacity-50 animate-pulse" style={{ animationDelay: "0.3s", transform: "rotate(45deg)" }}></div>
      </div>

      {/* Expanding rings - gold and silver */}
      <div className="absolute inset-0 flex items-center justify-center">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={`ring-${i}`}
            className="absolute border-2 rounded-full"
            style={{
              width: `${100 + i * 80}px`,
              height: `${100 + i * 80}px`,
              borderColor: i % 2 === 0 ? "#FBBF24" : "#D1D5DB",
              opacity: Math.max(0, 1 - i * 0.25),
              animation: `expandRing ${0.8 + i * 0.2}s ease-out forwards`,
              boxShadow: i % 2 === 0 
                ? `0 0 30px rgba(250, 204, 21, 0.8)`
                : `0 0 30px rgba(209, 213, 219, 0.8)`,
            }}
          ></div>
        ))}
      </div>

      {/* CSS animations */}
      <style>{`
        @keyframes scanline {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
        @keyframes expandRing {
          0% {
            transform: scale(0);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
