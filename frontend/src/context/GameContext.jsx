import { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [catalog, setCatalog] = useState([]);
  const [catalogById, setCatalogById] = useState({});
  const [advantage, setAdvantage] = useState({});
  const [stages, setStages] = useState([]);
  const [items, setItems] = useState({});
  const [trials, setTrials] = useState([]);
  const [summonCost, setSummonCost] = useState(300);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [c, s] = await Promise.all([api.get("/game/catalog"), api.get("/game/stages")]);
        setCatalog(c.data.ninjas);
        setAdvantage(c.data.element_advantage);
        setItems(c.data.items || {});
        setTrials(c.data.trials || []);
        setSummonCost(c.data.summon_cost || 300);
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
    <GameContext.Provider value={{ catalog, catalogById, advantage, stages, items, trials, summonCost, loading }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => useContext(GameContext);
