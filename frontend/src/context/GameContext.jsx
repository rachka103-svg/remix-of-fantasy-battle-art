import { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [catalog, setCatalog] = useState([]);
  const [catalogById, setCatalogById] = useState({});
  const [advantage, setAdvantage] = useState({});
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [c, s] = await Promise.all([api.get("/game/catalog"), api.get("/game/stages")]);
        setCatalog(c.data.ninjas);
        setAdvantage(c.data.element_advantage);
        const map = {};
        c.data.ninjas.forEach((n) => { map[n.id] = n; });
        setCatalogById(map);
        setStages(s.data.stages);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <GameContext.Provider value={{ catalog, catalogById, advantage, stages, loading }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => useContext(GameContext);
