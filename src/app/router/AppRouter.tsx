import { Route, Routes } from "react-router-dom";
import { ROUTES } from "@/shared/config";
import { HomePage } from "@/pages/home";
import { InvitePage } from "@/pages/invite";
import { NotFoundPage } from "@/pages/not-found";

export function AppRouter() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HomePage />} />
      <Route path={ROUTES.FRIEND} element={<InvitePage kind="friend" />} />
      <Route path={ROUTES.ROOM} element={<InvitePage kind="room" />} />
      <Route path={ROUTES.OPEN} element={<InvitePage kind="anime" />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
