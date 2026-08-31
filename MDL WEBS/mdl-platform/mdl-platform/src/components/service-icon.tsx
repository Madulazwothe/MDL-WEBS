import { Droplet, Flame, Hammer, Leaf, Sparkles, Toilet, Waves, Wrench, Zap, type LucideProps } from "lucide-react";

const ICONS: Record<string, React.ComponentType<LucideProps>> = {
  wrench: Wrench,
  waves: Waves,
  toilet: Toilet,
  flame: Flame,
  droplet: Droplet,
  zap: Zap,
  hammer: Hammer,
  sparkles: Sparkles,
  leaf: Leaf,
};

export function ServiceIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = ICONS[icon] ?? Wrench;
  return <Icon className={className} />;
}
