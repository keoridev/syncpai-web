import { ArrowUpRight, MessageSquarePlus, Send } from "lucide-react";
import {
  PrimaryCtaButton,
  RevealItem,
  SectionReveal,
  SpotlightCard,
} from "@/shared/ui";

const TELEGRAM_CHANNEL_URL = "https://t.me/syncpai";
const TELEGRAM_SUPPORT_URL = "https://t.me/syncpai_support_bot";

export function CommunityBanner() {
  return (
    <section
      id="community"
      className="relative border-b border-white/[0.08] py-16 sm:py-24"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealItem role="stage">
          <SpotlightCard className="rounded-2xl border border-white/[0.08] bg-[#13161F] p-7 hover:border-white/[0.16] sm:p-10">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F3F5F9] sm:text-3xl">
                  Следи за обновлениями и предлагай идеи
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#8E96A8] sm:text-base">
                  В Telegram-канале выходят анонсы новых версий, опросы по
                  будущим фичам и прямая связь с разработчиком.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:shrink-0">
                <PrimaryCtaButton
                  href={TELEGRAM_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3.5 text-sm"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>Telegram-канал SyncPai</span>
                </PrimaryCtaButton>

                <a
                  href={TELEGRAM_SUPPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#1A1E29] px-5 py-3.5 text-sm font-medium text-[#F3F5F9] transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#212635]"
                >
                  <MessageSquarePlus className="h-4 w-4 shrink-0 text-[#8E96A8]" />
                  <span>Сообщить о баге / Заказать фичу</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8E96A8] transition-transform duration-200 group-hover:translate-x-[3px]" />
                </a>
              </div>
            </div>
          </SpotlightCard>
        </RevealItem>
      </SectionReveal>
    </section>
  );
}
