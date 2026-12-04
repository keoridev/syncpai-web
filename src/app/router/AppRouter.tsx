import { Route, Routes } from "react-router-dom";
import { ROUTES } from "@/shared/config";
import { HomePage } from "@/pages/home";
import { NotFoundPage } from "@/pages/not-found";

export function AppRouter() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HomePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
