import React, { createContext, useContext, useState, useEffect } from 'react';

interface SoundContextType {
  soundsEnabled: boolean;
  soundsPermissionGranted: boolean;
  enableSounds: () => void;
  playSound: (url: string) => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [soundsEnabled, setSoundsEnabled] = useState(false);
  const [soundsPermissionGranted, setSoundsPermissionGranted] = useState(false);

  // Load sound permission from localStorage on mount
  useEffect(() => {
    const savedPermission = localStorage.getItem('soundsPermissionGranted');
    if (savedPermission === 'true') {
      setSoundsPermissionGranted(true);
      setSoundsEnabled(true);
    }
  }, []);

  const enableSounds = () => {
    // Play a silent sound to unlock audio on mobile
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.001);

    setSoundsPermissionGranted(true);
    setSoundsEnabled(true);
    localStorage.setItem('soundsPermissionGranted', 'true');
  };

  const playSound = (url: string) => {
    if (!soundsEnabled || !soundsPermissionGranted) return;

    try {
      const audio = new Audio(url);
      audio.volume = 0.7;
      audio.play().catch((err) => {
        console.warn('Failed to play sound:', err);
      });
    } catch (err) {
      console.warn('Error creating audio element:', err);
    }
  };

  return (
    <SoundContext.Provider value={{ soundsEnabled, soundsPermissionGranted, enableSounds, playSound }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within SoundProvider');
  }
  return context;
}
