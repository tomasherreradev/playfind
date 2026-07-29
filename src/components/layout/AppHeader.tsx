import Link from "next/link";
import { logout } from "@/app/login/actions";
import { auth } from "@/server/auth/config";
import { UserMenu } from "./UserMenu";

interface AppHeaderProps {
  selectedCount?: number;
}

/** Cabecera estilo streaming: logo, navegación y menú de usuario. */
export async function AppHeader({ selectedCount }: AppHeaderProps) {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="bg-background/70 sticky top-0 z-40 border-b border-white/5 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 sm:px-6">
        <Link href="/buscar" className="text-xl font-black tracking-tight">
          <span className="brand-gradient">PLAYFINDER</span>
        </Link>

        <nav className="text-muted hidden items-center gap-5 text-sm font-medium sm:flex">
          <Link href="/buscar" className="hover:text-foreground transition-colors">
            Inicio
          </Link>
          <Link href="/mis-plataformas" className="hover:text-foreground transition-colors">
            Mis plataformas
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <UserMenu
              name={user.name ?? "Usuario"}
              selectedCount={selectedCount}
              logoutAction={logout}
            />
          ) : (
            <Link
              href="/"
              className="bg-primary hover:bg-primary-hover rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors"
            >
              Ingresar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
