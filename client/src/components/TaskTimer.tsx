import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface TaskTimerProps {
  expiresAt: string | Date;
}

export function TaskTimer({ expiresAt }: TaskTimerProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date().getTime();
      const expireTime = new Date(expiresAt).getTime();
      const diff = expireTime - now;

      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft("EXPIRED");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m`);
      } else if (minutes > 0) {
        setTimeLeft(`${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${seconds}s`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  return (
    <div className={`flex items-center gap-2 text-xs font-semibold ${
      isExpired 
        ? "text-red-500" 
        : timeLeft.includes("m") && parseInt(timeLeft) < 5 
        ? "text-orange-500" 
        : "text-orange-400"
    }`}>
      <Clock className="w-3 h-3" />
      <span>⏱️ {timeLeft}</span>
    </div>
  );
}
