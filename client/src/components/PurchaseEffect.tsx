import { useEffect, useState } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  duration: number;
}

export function PurchaseEffect() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (!show) return;

    // Generate confetti particles
    const newParticles: Particle[] = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: 2 + Math.random() * 1,
    }));

    setParticles(newParticles);

    // Auto-hide after animation completes
    const timer = setTimeout(() => setShow(false), 3000);
    return () => clearTimeout(timer);
  }, [show]);

  if (!show || particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Center burst effect */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-32 h-32">
          {/* Glowing center circle */}
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 rounded-full blur-2xl opacity-60 animate-pulse"></div>

          {/* Star burst */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl animate-bounce">🎉</div>
          </div>

          {/* Expanding rings */}
          <div className="absolute inset-0 border-2 border-yellow-400 rounded-full animate-ping"></div>
          <div className="absolute -inset-4 border-2 border-orange-400 rounded-full animate-ping" style={{ animationDelay: "0.1s" }}></div>
          <div className="absolute -inset-8 border-2 border-red-400 rounded-full animate-ping" style={{ animationDelay: "0.2s" }}></div>
        </div>
      </div>

      {/* Confetti particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-2 h-2 rounded-full animate-pulse"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animation: `fall ${particle.duration}s ease-in forwards`,
            backgroundColor: ["#FFD700", "#FFA500", "#FF6B6B", "#4ECDC4", "#45B7D1"][
              Math.floor(Math.random() * 5)
            ],
            opacity: 0.8,
          }}
        >
          {["✨", "⭐", "💫", "🌟"][Math.floor(Math.random() * 4)]}
        </div>
      ))}

      {/* CSS animations */}
      <style>{`
        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
