import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, CheckCheck, LogOut, Menu, PawPrint, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth-store";

const navLinkClass = "text-muted-foreground transition-colors hover:text-foreground";
const navLinkActiveClass = "text-foreground";
const mobileLinkClass =
  "rounded-xl px-3 py-2.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";
const mobileActiveClass = "bg-secondary text-foreground";

export function SiteHeader() {
  const {
    markAllNotificationsAsRead,
    markNotificationAsRead,
    notifications,
    unreadNotifications,
    user,
    logout,
  } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2" onClick={closeMenu}>
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
            <PawPrint className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">Adoção Pets</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          {!user && (
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className={navLinkClass}
              activeProps={{ className: navLinkActiveClass }}
            >
              Início
            </Link>
          )}
          {user?.role !== "ong" && (
            <Link
              to="/pets"
              className={navLinkClass}
              activeProps={{ className: navLinkActiveClass }}
            >
              Pets
            </Link>
          )}
          {user?.role === "adopter" && (
            <>
              <Link
                to="/minhas-solicitacoes"
                className={navLinkClass}
                activeProps={{ className: navLinkActiveClass }}
              >
                Minhas solicitações
              </Link>
              <Link
                to="/perfil"
                className={navLinkClass}
                activeProps={{ className: navLinkActiveClass }}
              >
                Perfil
              </Link>
            </>
          )}
          {user?.role === "ong" && (
            <>
              <Link
                to="/ong"
                className={navLinkClass}
                activeProps={{ className: navLinkActiveClass }}
              >
                Painel
              </Link>
              <Link
                to="/ong/entrevistas"
                className={navLinkClass}
                activeProps={{ className: navLinkActiveClass }}
              >
                Entrevistas
              </Link>
              <Link
                to="/ong/perfil"
                className={navLinkClass}
                activeProps={{ className: navLinkActiveClass }}
              >
                Perfil
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {!user ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden md:inline-flex"
                onClick={() => navigate({ to: "/login" })}
              >
                Entrar
              </Button>
              <Button
                size="sm"
                className="hidden md:inline-flex"
                onClick={() => navigate({ to: "/cadastro" })}
              >
                Cadastrar
              </Button>
            </>
          ) : (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                Olá, <span className="font-medium text-foreground">{user.name}</span>
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Notificações${
                      unreadNotifications.length > 0
                        ? `, ${unreadNotifications.length} não lidas`
                        : ""
                    }`}
                    className="relative"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadNotifications.length > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground">
                        {unreadNotifications.length > 9 ? "9+" : unreadNotifications.length}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[min(360px,calc(100vw-2rem))] p-2">
                  <div className="flex items-center justify-between gap-2 px-2 py-1">
                    <DropdownMenuLabel className="px-0 py-0">Notificações</DropdownMenuLabel>
                    {unreadNotifications.length > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-full px-2 text-xs"
                        onClick={markAllNotificationsAsRead}
                      >
                        <CheckCheck className="mr-1 h-3.5 w-3.5" />
                        Marcar lidas
                      </Button>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  {notifications.length === 0 ? (
                    <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                      Nenhuma notificação por enquanto.
                    </div>
                  ) : (
                    notifications.slice(0, 6).map((notification) => (
                      <DropdownMenuItem
                        key={notification.id}
                        className="items-start rounded-xl p-3"
                        onSelect={() => markNotificationAsRead(notification.id)}
                      >
                        <span
                          className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary data-[read=true]:bg-muted"
                          data-read={Boolean(notification.readAt)}
                        />
                        <span className="min-w-0">
                          <span className="block font-medium">{notification.title}</span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                            {notification.description}
                          </span>
                          <span className="mt-1 block text-[11px] text-muted-foreground">
                            {formatNotificationDate(notification.createdAt)}
                          </span>
                        </span>
                      </DropdownMenuItem>
                    ))
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                aria-label="Sair"
                className="hidden md:inline-flex"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          )}

          <Button
            variant="ghost"
            size="icon"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            className="md:hidden"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-border/60 bg-background/95 px-6 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-1 text-sm font-medium">
            {!user && (
              <Link
                to="/"
                activeOptions={{ exact: true }}
                className={mobileLinkClass}
                activeProps={{ className: mobileActiveClass }}
                onClick={closeMenu}
              >
                Início
              </Link>
            )}
            {user?.role !== "ong" && (
              <Link
                to="/pets"
                className={mobileLinkClass}
                activeProps={{ className: mobileActiveClass }}
                onClick={closeMenu}
              >
                Pets
              </Link>
            )}
            {user?.role === "adopter" && (
              <>
                <Link
                  to="/minhas-solicitacoes"
                  className={mobileLinkClass}
                  activeProps={{ className: mobileActiveClass }}
                  onClick={closeMenu}
                >
                  Minhas solicitações
                </Link>
                <Link
                  to="/perfil"
                  className={mobileLinkClass}
                  activeProps={{ className: mobileActiveClass }}
                  onClick={closeMenu}
                >
                  Perfil
                </Link>
              </>
            )}
            {user?.role === "ong" && (
              <>
                <Link
                  to="/ong"
                  className={mobileLinkClass}
                  activeProps={{ className: mobileActiveClass }}
                  onClick={closeMenu}
                >
                  Painel
                </Link>
                <Link
                  to="/ong/entrevistas"
                  className={mobileLinkClass}
                  activeProps={{ className: mobileActiveClass }}
                  onClick={closeMenu}
                >
                  Entrevistas
                </Link>
                <Link
                  to="/ong/perfil"
                  className={mobileLinkClass}
                  activeProps={{ className: mobileActiveClass }}
                  onClick={closeMenu}
                >
                  Perfil
                </Link>
              </>
            )}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-border/60 pt-4">
            {!user ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    navigate({ to: "/login" });
                    closeMenu();
                  }}
                >
                  Entrar
                </Button>
                <Button
                  onClick={() => {
                    navigate({ to: "/cadastro" });
                    closeMenu();
                  }}
                >
                  Cadastrar
                </Button>
              </>
            ) : (
              <Button
                variant="ghost"
                className="justify-start gap-2"
                onClick={() => {
                  logout();
                  closeMenu();
                }}
              >
                <LogOut className="h-4 w-4" />
                Sair
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function formatNotificationDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
