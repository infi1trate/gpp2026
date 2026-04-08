import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";

interface SoundContextValue {
  soundEnabled: boolean;
  toggleSound: () => void;
}

const SoundContext = createContext<SoundContextValue>({ soundEnabled: true, toggleSound: () => {} });

export const useSoundEnabled = () => useContext(SoundContext);

export const SoundProvider = ({ children }: { children: ReactNode }) => {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      const stored = localStorage.getItem("gpp-sound");
      return stored !== "off";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("gpp-sound", soundEnabled ? "on" : "off");
    } catch {}
  }, [soundEnabled]);

  const toggleSound = useCallback(() => setSoundEnabled((prev) => !prev), []);

  return (
    <SoundContext.Provider value={{ soundEnabled, toggleSound }}>
      {children}
    </SoundContext.Provider>
  );
};
