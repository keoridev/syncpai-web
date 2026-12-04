import { BRAND_ASSETS } from "@/shared/assets";
import { cn } from "@/shared/lib";

export type PaiMascotVariant =
  | "hero"
  | "happy"
  | "watch"
  | "syncSuccess"
  | "mangaReading"
  | "mangaHype"
  | "mangaCurious"
  | "error404";

interface PaiMascotProps {
  variant: PaiMascotVariant;
  alt?: string;
  className?: string;
}

const MASCOT_ALTS: Record<PaiMascotVariant, string> = {
  hero: "Pai-chan — маскот SyncPai",
  happy: "Радостная Pai-chan",
  watch: "Pai-chan в комнате совместного просмотра",
  syncSuccess: "Pai-chan — синхронизация успешна",
  mangaReading: "Pai-chan читает мангу",
  mangaHype: "Pai-chan в восторге от манги",
  mangaCurious: "Любопытная Pai-chan",
  error404: "Pai-chan — страница не найдена",
};

export function PaiMascot({ variant, alt, className }: PaiMascotProps) {
  return (
    <img
      src={BRAND_ASSETS.mascot[variant]}
      alt={alt ?? MASCOT_ALTS[variant]}
      className={cn("h-full w-full object-contain select-none", className)}
      draggable={false}
    />
  );
}
