import React, { createContext, useContext, useEffect, useState } from 'react';

export type PhysicsMode = 'zero-g' | 'lock';

interface PhysicsContextValue {
  mode: PhysicsMode;
  isZeroG: boolean;
  prefersReducedMotion: boolean;
  toggleMode: () => void;
  setMode: (mode: PhysicsMode) => void;
}

const PhysicsContext = createContext<PhysicsContextValue | null>(null);

export const PhysicsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [mode, setMode] = useState<PhysicsMode>('zero-g');

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) {
        setMode('lock');
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const toggleMode = () => {
    setMode((prev) => (prev === 'zero-g' ? 'lock' : 'zero-g'));
  };

  const effectiveZeroG = mode === 'zero-g' && !prefersReducedMotion;

  return (
    <PhysicsContext.Provider
      value={{
        mode: effectiveZeroG ? 'zero-g' : 'lock',
        isZeroG: effectiveZeroG,
        prefersReducedMotion,
        toggleMode,
        setMode,
      }}
    >
      {children}
    </PhysicsContext.Provider>
  );
};

export function usePhysics(): PhysicsContextValue {
  const ctx = useContext(PhysicsContext);
  if (!ctx) {
    throw new Error('usePhysics must be used within PhysicsProvider');
  }
  return ctx;
}
