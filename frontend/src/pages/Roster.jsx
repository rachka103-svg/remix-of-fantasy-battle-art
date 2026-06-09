import { useState } from "react";
import { toast } from "sonner";
import { ArrowUp, Coins, Loader2, Heart, Sword, Shield, Wind } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useGame } from "@/context/GameContext";
import { NinjaCard } from "@/components/NinjaCard";
import { RARITY, ELEMENT, portraitUrl } from "@/lib/styles";
import api, { formatApiErrorDetail } from "@/lib/api";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function Roster() {
  const { user, setUser } = useAuth();
  const { catalogById } = useGame();
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);

  const owned = (user?.ninjas || []).map((inst) => ({ ...inst, ...catalogById[inst.template_id], rarity: catalogById[inst.template_id]?.rarity }))
    .sort((a, b) => (RARITY[b.rarity]?.color ? 0 : 0) || b.power - a.power);

  const sel = selected ? user.ninjas.find((n) => n.instance_id === selected) : null;
  const selTpl = sel ? catalogById[sel.template_id] : null;

  const levelUp = async () => {
    setBusy(true);
    try {
      const { data } = await api.post("/game/levelup", { instance_id: selected });
      setUser(data);
      toast.success("Ninja leveled up!");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setBusy(false);
    }
  };

  const cost = sel ? sel.level * 120 : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="roster-page">
      <div className="mb-6">
        <h1 className="font-display text-5xl tracking-wide text-white">ROSTER</h1>
        <p className="text-slate-400">{owned.length} shinobi in your ranks.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {owned.map((n) => (
          <NinjaCard key={n.instance_id} ninja={n} testid={`roster-card-${n.template_id}`} onClick={() => setSelected(n.instance_id)} />
        ))}
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg panel border-white/10 p-0 overflow-hidden" data-testid="ninja-detail-dialog">
          {sel && selTpl && (
            <div>
              <DialogTitle className="sr-only">{selTpl.name} details</DialogTitle>
              <DialogDescription className="sr-only">Stats and jutsu for {selTpl.name}</DialogDescription>
              <div className="relative h-56">
                <img src={portraitUrl(selTpl.id)} alt={selTpl.name} className="w-full h-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-display px-2 rounded text-[#05050A]" style={{ background: RARITY[selTpl.rarity].color }}>{selTpl.rarity}</span>
                    <span className="text-sm px-2 py-0.5 rounded" style={{ background: `${ELEMENT[selTpl.element].color}22`, color: ELEMENT[selTpl.element].color }}>{selTpl.element}</span>
                  </div>
                  <h2 className="font-display text-4xl tracking-wide text-white leading-none">{selTpl.name}</h2>
                  <p className="text-xs text-chakra italic">{selTpl.title}</p>
                </div>
                <span className="absolute top-3 right-4 font-display text-2xl text-white glow-text-cyan">Lv. {sel.level}</span>
              </div>

              <div className="p-5">
                <div className="grid grid-cols-4 gap-2 mb-4">
                  <StatBox icon={Heart} label="HP" value={sel.stats.hp} color="#FF1744" />
                  <StatBox icon={Sword} label="ATK" value={sel.stats.atk} color="#FF5722" />
                  <StatBox icon={Shield} label="DEF" value={sel.stats.def} color="#29B6F6" />
                  <StatBox icon={Wind} label="SPD" value={sel.stats.spd} color="#00E676" />
                </div>

                <p className="text-xs uppercase tracking-widest text-slate-500 mb-2">Jutsu</p>
                <div className="space-y-2 mb-5">
                  {selTpl.jutsus.map((j) => (
                    <div key={j.id} className="flex items-start gap-3 p-2 rounded bg-black/30">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white text-sm">{j.name}</span>
                          {j.chakra_cost > 0 ? (
                            <span className="text-[10px] text-chakra">{j.chakra_cost} CK</span>
                          ) : (
                            <span className="text-[10px] text-slate-500">Basic</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">{j.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={levelUp}
                  disabled={busy || (user?.ryo || 0) < cost}
                  data-testid="levelup-button"
                  className="w-full py-3 rounded-lg font-display text-xl tracking-wide bg-chakra text-[#05050A] hover:bg-cyan-300 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowUp className="w-5 h-5" />}
                  LEVEL UP
                  <span className="flex items-center gap-1 text-base"><Coins className="w-4 h-4" />{cost}</span>
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const StatBox = ({ icon: Icon, label, value, color }) => (
  <div className="rounded bg-black/30 p-2 flex flex-col items-center">
    <Icon className="w-4 h-4 mb-1" style={{ color }} />
    <span className="font-display text-xl text-white leading-none">{value}</span>
    <span className="text-[10px] text-slate-500">{label}</span>
  </div>
);
