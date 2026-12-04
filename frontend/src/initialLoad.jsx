import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import LoadingScreen from "./components/LoadingScreen.jsx";



const InitialLoadContext = createContext(null);

export function InitialLoadProvider({ children }) {
  const [done, setDone] = useState(false);
  const state = useRef({ pending: 0, fontsReady: false, done: false });

  const tracker = useMemo(() => {
    function check() {
      const s = state.current;
      if (!s.done && s.fontsReady && s.pending === 0) {
        s.done = true;
        setDone(true);
      }
    }
    return {
      begin() {
        if (!state.current.done) state.current.pending += 1;
      },
      end() {
        if (state.current.done) return;
        state.current.pending -= 1;
        check();
      },
      fontsLoaded() {
        state.current.fontsReady = true;
        check();
      },
    };
  }, []);


  useEffect(() => {
    document.fonts.ready.catch(() => {}).finally(tracker.fontsLoaded);
  }, [tracker]);

  return (
    <InitialLoadContext.Provider value={tracker}>
      <LoadingScreen hidden={done} />
      {children}
    </InitialLoadContext.Provider>
  );
}


export function useInitialLoad(isLoading) {
  const tracker = useContext(InitialLoadContext);

  useEffect(() => {
    if (!isLoading || !tracker) return;
    tracker.begin();
    return () => tracker.end();
  }, [isLoading, tracker]);
}
