"use client";

import { Bell, Mail, Sun, Moon } from "lucide-react";
import Link from "next/link";
import { useAlertasRetraso } from "./AlertasRetraso";
import { useUsuarioActualContext } from "@/components/intranet/AuthGuard";
import { useTheme } from "@/components/providers/ThemeProvider";
import { type Rol } from "@/lib/roles";

const rolLabel: Record<Rol, string> = {
  admin: "Administrador",
  recepcionista: "Recepcionista",
  operario: "Operario",
  repartidor: "Repartidor",
  conductor: "Conductor",
  cliente: "Cliente",
};

/**
 * Barra superior compartida de la intranet (estilo dashboard moderno):
 * accesos rápidos y la identidad del usuario. Sólo se muestra en pantallas
 * grandes; en móvil la navegación la resuelve el encabezado con menú hamburguesa del Sidebar.
 */
export default function IntranetTopbar() {
  const usuario = useUsuarioActualContext();
  const { resolvedTheme, setTheme } = useTheme();
  const { alertas, error } = useAlertasRetraso();

  const rol = (usuario?.rol.nombre as Rol) ?? "admin";
  const nombreCompleto = usuario ? `${usuario.nombre} ${usuario.apellido ?? ""}`.trim() : "Usuario";
  const inicial = usuario?.nombre?.charAt(0).toUpperCase() ?? "U";

  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  return (
    <header className="hidden lg:flex items-center gap-4 px-6 py-4">
      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          title="Cambiar tema"
          aria-label="Cambiar tema"
          className="grid place-items-center w-10 h-10 rounded-2xl bg-white/70 dark:bg-white/5 border border-stone-200/70 dark:border-white/5 text-stone-500 dark:text-stone-400 hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-300 dark:hover:border-brand-500/20 transition-[color,border-color,transform] duration-150 active:scale-95 cursor-pointer"
        >
          <Sun className="w-[18px] h-[18px] hidden dark:block animate-[skeleton-aparecer_150ms_ease-out]" />
          <Moon className="w-[18px] h-[18px] dark:hidden animate-[skeleton-aparecer_150ms_ease-out]" />
        </button>
        <Link
          href="/intranet/comunicacion"
          title="Comunicación interna"
          aria-label="Comunicación interna"
          className="relative grid place-items-center w-10 h-10 rounded-2xl bg-white/70 dark:bg-white/5 border border-stone-200/70 dark:border-white/5 text-stone-500 dark:text-stone-400 hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-300 dark:hover:border-brand-500/20 transition-[color,border-color,transform] duration-150 active:scale-95 cursor-pointer"
        >
          <Mail className="w-[18px] h-[18px]" />
        </Link>
        {rol === "admin" && <Link href={alertas[0]?.href ?? "/intranet#alertas-retraso"} aria-label={error ? "Error al actualizar alertas de retraso" : `Alertas de retraso: ${alertas.length}`} className="relative grid place-items-center w-10 h-10 rounded-2xl bg-white/70 dark:bg-white/5 border border-stone-200/70 dark:border-white/5 text-stone-500 dark:text-stone-400 hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-300 dark:hover:border-brand-500/20 transition-[color,border-color,transform] duration-150 active:scale-95 cursor-pointer">
          <Bell className="w-[18px] h-[18px]" />
          {(alertas.length > 0 || error) && <span className="absolute -top-1 -right-1 rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">{error ? "!" : alertas.length}</span>}
        </Link>}
      </div>

      <div
        className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-2xl bg-white/70 dark:bg-white/5 border border-stone-200/70 dark:border-white/5"
      >
        <div className="text-right leading-tight">
          <p className="text-xs font-bold text-stone-800 dark:text-white truncate max-w-[10rem]">
            {nombreCompleto}
          </p>
          <p className="text-[10px] text-stone-400 dark:text-stone-500 truncate max-w-[10rem]">
            {rolLabel[rol]}
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-gradient-brand grid place-items-center text-white text-sm font-bold shrink-0">
          {inicial}
        </div>
      </div>
    </header>
  );
}
