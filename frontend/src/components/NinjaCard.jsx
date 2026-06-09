import { motion } from "framer-motion";
import { RARITY, ELEMENT } from "@/lib/styles";

export const NinjaCard = ({ ninja, onClick, selected, disabled, badge, testid }) => {
  // ninja: a catalog template OR an owned instance merged with template fields
  const rarity = RARITY[ninja.rarity] || RARITY.R;
  const element = ELEMENT[ninja.element] || {};
  return (
    <motion.button
      type="button"
      whileHover={disabled ? {} : { y: -4 }}
      whileTap={disabled ? {} : { scale: 0.96 }}
      onClick={onClick}
      disabled={disabled}
      data-testid={testid}
      className={`relative text-left rounded-md overflow-hidden group panel transition-all ${
        selected ? "ring-2 ring-cyan-400 glow-cyan" : ""
      } ${disabled ? "opacity-50 grayscale" : ""}`}
      style={{ borderBottom: `3px solid ${rarity.color}` }}
    >
      <div className="aspect-[3/4] overflow-hidden bg-black/40 relative">
        <img
          src={ninja.portrait || `/ninjas/${ninja.templateId || ninja.id}.png`}
          alt={ninja.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
        <span
          className="absolute top-1.5 left-1.5 font-display text-sm px-1.5 leading-tight rounded"
          style={{ background: rarity.color, color: "#05050A" }}
        >
          {rarity.label}
        </span>
        <span
          className="absolute top-1.5 right-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded"
          style={{ background: `${element.color}26`, color: element.color, border: `1px solid ${element.color}66` }}
        >
          {ninja.element}
        </span>
        {ninja.level != null && (
          <span className="absolute bottom-1.5 right-1.5 font-display text-base text-white glow-text-cyan">Lv.{ninja.level}</span>
        )}
        {badge}
      </div>
      <div className="px-2 py-1.5">
        <p className="font-display text-base tracking-wide text-white truncate leading-none">{ninja.name}</p>
        <p className="text-[11px] text-slate-400 truncate">{ninja.role}</p>
      </div>
    </motion.button>
  );
};
