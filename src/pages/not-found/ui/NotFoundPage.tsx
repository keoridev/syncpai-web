import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/shared/config";
import { PaiMascot } from "@/shared/ui";

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0C0E13] px-4 text-center text-[#F3F5F9]">
      <div className="mb-4 h-44 w-44">
        <PaiMascot variant="error404" />
      </div>
      <span className="font-mono-code rounded-md border border-white/[0.08] bg-[#13161F] px-3 py-1 text-xs text-[#8E96A8]">
        404
      </span>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.025em] sm:text-4xl">
        Страница не найдена
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#8E96A8]">
        Запрошенный адрес не существует. Вернитесь на главную страницу SyncPai,
        чтобы скачать актуальную версию приложения.
      </p>
      <Link
        to={ROUTES.HOME}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F25C54] px-5 py-3 text-sm font-medium text-[#F3F5F9] transition-colors hover:bg-[#FF6F68]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>На главную</span>
      </Link>
    </main>
  );
}
