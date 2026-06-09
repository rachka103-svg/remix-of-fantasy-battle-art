import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Coins, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import api, { formatApiErrorDetail } from "@/lib/api";
import { RARITY, ELEMENT, portraitUrl } from "@/lib/styles";

const COST = 300;

export default function Summon() {
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const summon = async () => {
    setBusy(true);
    setResult(null);
    try {
      const { data } = await api.post("/game/summon");
      setUser(data.profile);
      // small suspense delay
      setTimeout(() => setResult(data.summoned), 600);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setTimeout(() => setBusy(false), 600);
    }
  };

  const rarity = result ? RARITY[result.rarity] : null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 text-center" data-testid="summon-page">
      <h1 className="font-display text-6xl tracking-wide text-white">SUMMONING ALTAR</h1>
      <p className="text-slate-400 mb-8">Spend Ryo to recruit a random shinobi. Legendary heroes await the fortunate.</p>

      <div className="relative panel rounded-2xl p-10 min-h-[420px] flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0 opacity-30 pointer-events-none"
          style={{ background: "radial-gradient(circle at 50% 40%, rgba(213,0,249,0.25), transparent 60%)" }} />

        <AnimatePresence mode="wait">
          {busy && !result ? (
            <motion.div key="loading" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative z-10">
              <Sparkles className="w-20 h-20 text-jutsu animate-pulse mx-auto" />
              <p className="font-display text-3xl text-white mt-4 tracking-widest">SUMMONING…</p>
            </motion.div>
          ) : result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.6, rotateY: 90 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ type: "spring", stiffness: 120 }}
              className="relative z-10"
              data-testid="summon-result"
            >
              <div className="relative w-48 mx-auto rounded-xl overflow-hidden" style={{ boxShadow: `0 0 40px ${rarity.color}` }}>
                <img src={portraitUrl(result.template_id)} alt={result.name} className="w-full aspect-[3/4] object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <span className="absolute top-2 left-2 font-display text-lg px-2 rounded text-[#05050A]" style={{ background: rarity.color }}>{result.rarity}</span>
              </div>
              <h2 className="font-display text-4xl tracking-wide text-white mt-4">{result.name}</h2>
              <p className="text-lg font-semibold" style={{ color: rarity.color }}>{rarity.name} · {result.element}</p>
            </motion.div>
          ) : (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10">
              <Sparkles className="w-20 h-20 text-jutsu/50 mx-auto" />
              <p className="text-slate-400 mt-4">Tap the altar to call forth a new ally.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={summon}
        disabled={busy || (user?.ryo || 0) < COST}
        data-testid="summon-button"
        className="mt-6 inline-flex items-center gap-3 px-10 py-4 rounded-xl font-display text-2xl tracking-wider bg-jutsu text-white hover:bg-fuchsia-500 transition-colors disabled:opacity-50"
      >
        {busy ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
        SUMMON
        <span className="flex items-center gap-1 text-xl"><Coins className="w-5 h-5" />{COST}</span>
      </button>
      {(user?.ryo || 0) < COST && <p className="text-xs text-fox mt-2">Not enough Ryo — win battles to earn more.</p>}
    </div>
  );
}
