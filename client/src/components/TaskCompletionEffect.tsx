import { useState, useEffect } from "react";
import { playAchievementSequence, resumeAudioContext } from "@/lib/audioSynthesis";
import { playCustomSound } from "@/lib/customSoundPlayer";
import { useSound } from "@/contexts/SoundContext";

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

interface TaskCompletionEffectProps {
  customSoundUrl?: string;
  onComplete?: () => void;
}

export function TaskCompletionEffect({
  customSoundUrl,
  onComplete,
}: TaskCompletionEffectProps) {
  const { soundsPermissionGranted } = useSound();
  const [particles, setParticles] = useState<Particle[]>([]);
  const [stars, setStars] = useState<Star[]>([]);
  const [lightnings, setLightnings] = useState<Lightning[]>([]);
  const [confetti, setConfetti] = useState<Confetti[]>([]);
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (!show) {
      onComplete?.();
      return;
    }

    // Resume audio context and play celebratory sound sequence only if sounds are enabled
    if (soundsPermissionGranted) {
      resumeAudioContext();
      if (customSoundUrl && customSoundUrl.trim()) {
        playCustomSound(customSoundUrl);
      } else {
        playAchievementSequence();
      }
    }

    // Generate gold and silver particles
    const newParticles: Particle[] = Array.from({ length: 200 }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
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
    const confettiColors = [
      "#FF0000",
      "#00FFFF",
      "#00FF00",
      "#FF1493",
      "#FFD700",
      "#FFA500",
      "#9400D3",
      "#FFA500",
    ];
    const newConfetti: Confetti[] = Array.from({ length: 120 }, (_, i) => {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 3 + Math.random() * 8;
      return {
        id: i,
        x: 50,
        y: 50,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2,
        life: 1,
        size: 4 + Math.random() * 8,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      };
    });

    setConfetti(newConfetti);

    // Animation loop
    const interval = setInterval(() => {
      setParticles((prev) => {
        const updated = prev.map((p) => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy + 0.2,
          vy: p.vy + 0.2,
          life: p.life - 0.01,
        }));
        return updated.filter((p) => p.life > 0);
      });

      setStars((prev) =>
        prev.map((s) => ({
          ...s,
          distance: Math.min(s.distance + 2, 150),
          rotation: s.rotation + 8,
        }))
      );

      setLightnings((prev) =>
        prev.map((l) => ({
          ...l,
          length: l.length + (Math.random() - 0.5) * 35,
          opacity: Math.random() > 0.7 ? 1 : 0.2,
        }))
      );

      setConfetti((prev) => {
        const updated = prev.map((c) => ({
          ...c,
          x: c.x + c.vx,
          y: c.y + c.vy,
          vy: c.vy + 0.2,
          rotation: c.rotation + c.rotationSpeed,
          life: c.life - 0.01,
        }));

        // Add new confetti every 8 frames
        if (Math.random() < 0.15) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 3 + Math.random() * 8;
          const confettiColors = [
            "#FF0000",
            "#00FFFF",
            "#00FF00",
            "#FF1493",
            "#FFD700",
            "#FFA500",
            "#9400D3",
            "#FFA500",
          ];
          updated.push({
            id: Date.now() + Math.random(),
            x: 50,
            y: 50,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.2,
            life: 1,
            size: 4 + Math.random() * 8,
            color:
              confettiColors[Math.floor(Math.random() * confettiColors.length)],
          });
        }

        return updated.filter((c) => c.life > 0);
      });
    }, 30);

    // Auto-hide after 4 seconds
    const timeout = setTimeout(() => {
      setShow(false);
    }, 4000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [show, customSoundUrl, onComplete]);

  if (!show) return null;

  const centerX = 50;
  const centerY = 50;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* Expanding rings */}
        {[0, 1, 2, 3].map((i) => {
          const delay = i * 0.3;
          const elapsed = (Date.now() % 4000) / 1000;
          const ringLife = Math.max(0, (elapsed - delay) / 3);
          if (ringLife < 1) {
            const radius = ringLife * 40;
            const opacity = 1 - ringLife;
            const color = i % 2 === 0 ? "#FBBF24" : "#D1D5DB";
            return (
              <circle
                key={`ring-${i}`}
                cx={centerX}
                cy={centerY}
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth="0.5"
                opacity={opacity}
              />
            );
          }
          return null;
        })}

        {/* Lightning bolts */}
        {lightnings.map((l) => {
          const endX = centerX + Math.cos(l.angle) * (l.length / 100);
          const endY = centerY + Math.sin(l.angle) * (l.length / 100);
          return (
            <line
              key={`lightning-${l.id}`}
              x1={centerX}
              y1={centerY}
              x2={endX}
              y2={endY}
              stroke="#FBBF24"
              strokeWidth="0.3"
              opacity={l.opacity}
              filter="drop-shadow(0 0 0.5px #FBBF24)"
            />
          );
        })}

        {/* Stars */}
        {stars.map((s) => {
          const x = centerX + Math.cos(s.angle) * (s.distance / 100);
          const y = centerY + Math.sin(s.angle) * (s.distance / 100);
          return (
            <g
              key={`star-${s.id}`}
              transform={`translate(${x}, ${y}) rotate(${s.rotation})`}
            >
              <polygon
                points="0,-0.3 0.1,-0.1 0.3,-0.1 0.15,0 0.2,0.3 0,-0.15 -0.2,0.3 -0.15,0 -0.3,-0.1 -0.1,-0.1"
                fill="#FBBF24"
                filter="drop-shadow(0 0 0.3px #FBBF24)"
              />
            </g>
          );
        })}

        {/* Particles */}
        {particles.map((p) => (
          <circle
            key={`particle-${p.id}`}
            cx={p.x}
            cy={p.y}
            r={p.size / 100}
            fill={p.color === "gold" ? "#FBBF24" : "#D1D5DB"}
            opacity={p.life}
            filter={`drop-shadow(0 0 ${p.size / 50}px ${
              p.color === "gold" ? "#FBBF24" : "#D1D5DB"
            })`}
          />
        ))}

        {/* Confetti */}
        {confetti.map((c) => (
          <g
            key={`confetti-${c.id}`}
            transform={`translate(${c.x}, ${c.y}) rotate(${c.rotation})`}
            opacity={c.life}
          >
            <rect
              x={-c.size / 200}
              y={-c.size / 200}
              width={c.size / 100}
              height={c.size / 100}
              fill={c.color}
              filter={`drop-shadow(0 0 ${c.size / 50}px ${c.color})`}
            />
          </g>
        ))}
      </svg>

      {/* "МОЛОДЕЦ!" Text */}
      <div
        className="absolute text-center pointer-events-none"
        style={{
          fontSize: "48px",
          fontWeight: "bold",
          color: "#FBBF24",
          textShadow: `0 0 20px #FBBF24, 0 0 40px #FBBF24, 0 0 60px #FBBF24`,
          animation: "pulse 1s ease-in-out infinite",
          zIndex: 10,
        }}
      >
        МОЛОДЕЦ!
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.8;
          }
        }
      `}</style>
    </div>
  );
}
