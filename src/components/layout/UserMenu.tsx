"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface UserMenuProps {
  name: string;
  selectedCount?: number;
  /** Server action de cierre de sesión (se pasa como prop desde el server). */
  logoutAction: (formData: FormData) => void | Promise<void>;
}

/**
 * Menú de usuario (avatar + dropdown). Client component con estado propio para
 * evitar el atributo `open` no determinista de <details> (que provoca errores de
 * hidratación) y para cerrar al hacer clic afuera.
 */
export function UserMenu({ name, selectedCount, logoutAction }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const initial = (name || "?").charAt(0).toUpperCase();

  useEffect(() => {
    if (!open) {
      return;
    }
    function onPointerDown(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menú de usuario"
        className="from-accent to-primary flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br text-sm font-bold text-white shadow-lg transition-transform hover:scale-105"
      >
        {initial}
      </button>

      {open && (
        <div
          role="menu"
          className="border-border bg-surface animate-fade-in absolute right-0 mt-2 w-56 rounded-xl border p-2 shadow-2xl"
        >
          <p className="text-muted px-3 py-2 text-xs">
            Sesión de <span className="text-foreground font-medium">{name}</span>
          </p>
          <Link
            href="/mis-plataformas"
            onClick={() => setOpen(false)}
            className="hover:bg-surface-2 flex items-center justify-between rounded-lg px-3 py-2 text-sm"
          >
            Mis plataformas
            {typeof selectedCount === "number" && selectedCount > 0 && (
              <span className="bg-primary rounded-full px-1.5 py-0.5 text-xs font-semibold text-white">
                {selectedCount}
              </span>
            )}
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-danger hover:bg-surface-2 w-full rounded-lg px-3 py-2 text-left text-sm"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
