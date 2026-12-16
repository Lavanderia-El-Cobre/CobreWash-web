"use client";

import { createContext, useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { EncabezadoHueso, Hueso, IndicadoresHueso, TablaHueso } from "@/components/intranet/Skeleton";
import { useUsuarioActual, type UsuarioActual } from "@/lib/firebase/useUsuarioActual";
import { esRolInterno } from "@/lib/roles";

const UsuarioActualContext = createContext<UsuarioActual | null>(null);

/** Obtiene el perfil autenticado provisto por `AuthGuard` dentro de la intranet. */
export function useUsuarioActualContext() {
  return useContext(UsuarioActualContext);
}

/**
 * Guarda de sesión para todo el shell de la intranet.
 * Verifica autenticación y pertenencia a un rol interno antes de renderizar `children`
 * para evitar destellos de vistas protegidas, y expone al usuario vía contexto.
 */
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { usuario, loading } = useUsuarioActual();

  useEffect(() => {
    if (loading) return;
    if (!usuario) {
      router.push("/?login=1");
      return;
    }
    // Solo los roles internos (admin, recepcionista, operario, reparto) usan el shell
    // de la intranet. El cliente tiene su propio dashboard en /cuenta.
    if (!esRolInterno(usuario.rol.nombre)) {
      router.push("/cuenta");
    }
  }, [loading, usuario, router]);

  if (loading || !usuario || !esRolInterno(usuario.rol.nombre)) {
    return <ShellHueso />;
  }

  return <UsuarioActualContext.Provider value={usuario}>{children}</UsuarioActualContext.Provider>;
}

/**
 * Esqueleto del shell de la intranet mientras se valida la sesión: barra
 * lateral, barra superior y una vista tipo panel. Reproduce las mismas
 * medidas que el layout real para que el contenido aparezca sin saltos.
 */
function ShellHueso() {
  return (
    <div aria-busy="true" className="skeleton-entrada relative flex h-screen overflow-hidden bg-gradient-to-br from-orange-50 via-stone-50 to-amber-50/60 dark:from-stone-950 dark:via-stone-950 dark:to-stone-900">
      <span className="sr-only">Verificando tu sesión…</span>
      <aside aria-hidden className="glass-shell hidden w-[248px] shrink-0 flex-col border-r border-stone-200/70 lg:flex dark:border-white/5">
        <div className="flex items-center gap-3 border-b border-stone-200 p-5 dark:border-white/5">
          <Hueso className="h-9 w-9 rounded-xl" />
          <div className="space-y-1.5"><Hueso className="h-3 w-20" /><Hueso className="h-3 w-14" /></div>
        </div>
        <div className="space-y-1.5 p-3">
          <Hueso className="mx-3 mb-3 mt-2 h-2 w-24" />
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-2.5">
              <Hueso className="h-[18px] w-[18px] rounded-md" />
              <Hueso className={`h-3 ${["w-24", "w-20", "w-28", "w-16"][i % 4]}`} />
            </div>
          ))}
        </div>
      </aside>
      <div aria-hidden className="fixed inset-x-0 top-0 z-50 flex items-center gap-3 px-4 py-3 lg:hidden">
        <Hueso className="h-5 w-5" /><Hueso className="h-7 w-7 rounded-lg" /><Hueso className="h-3 w-32" />
      </div>
      <div className="flex flex-1 flex-col overflow-hidden pt-14 lg:pt-0">
        <div aria-hidden className="hidden items-center justify-end gap-2 px-6 py-4 lg:flex">
          <Hueso className="h-10 w-10 rounded-2xl" /><Hueso className="h-10 w-10 rounded-2xl" />
          <Hueso className="ml-2 h-12 w-44 rounded-2xl" />
        </div>
        <div className="flex-1 space-y-6 overflow-hidden p-4 sm:p-6">
          <EncabezadoHueso />
          <IndicadoresHueso cantidad={4} />
          <TablaHueso filas={7} />
        </div>
      </div>
    </div>
  );
}
