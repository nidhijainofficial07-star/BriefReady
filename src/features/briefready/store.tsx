import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { demoAnalyses, type Analysis } from "./analysis";
type Profile = { name: string; email: string; compact: boolean };
type Store = {
  analyses: Analysis[];
  current: Analysis | undefined;
  select: (id: string) => void;
  save: (analysis: Analysis) => void;
  profile: Profile;
  setProfile: (profile: Profile) => void;
  storageError: boolean;
};
const Context = createContext<Store | undefined>(undefined);
export function BriefProvider({ children }: { children: ReactNode }) {
  const [analyses, setAnalyses] = useState<Analysis[]>(demoAnalyses);
  const [currentId, setCurrentId] = useState("demo-0");
  const [profile, setProfile] = useState<Profile>({
    name: "Alex Morgan",
    email: "alex.morgan@example.com",
    compact: false,
  });
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("briefready-demo-v1");
      if (raw) {
        const data = JSON.parse(raw) as {
          analyses: Analysis[];
          profile: Profile;
          currentId: string;
        };
        if (Array.isArray(data.analyses) && data.profile && typeof data.currentId === "string") {
          setAnalyses(data.analyses);
          setProfile(data.profile);
          setCurrentId(data.currentId);
        }
      }
    } catch {
      setStorageError(true);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("briefready-demo-v1", JSON.stringify({ analyses, profile, currentId }));
    } catch {
      setStorageError(true);
    }
  }, [analyses, profile, currentId, ready]);
  const save = (a: Analysis) => {
    setAnalyses((prev) => [a, ...prev.filter((item) => item.id !== a.id)]);
    setCurrentId(a.id);
  };
  return (
    <Context.Provider
      value={{
        analyses,
        current: analyses.find((a) => a.id === currentId),
        select: setCurrentId,
        save,
        profile,
        setProfile,
        storageError,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useBriefStore() {
  const store = useContext(Context);
  if (!store) throw new Error("BriefReady provider is missing");
  return store;
}
