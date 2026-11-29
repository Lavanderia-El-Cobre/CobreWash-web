"use client";
// Client Component: lee `mode`/`oobCode` de la URL y completa la acción con el SDK web de Firebase Auth.

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, MailCheck, ShieldCheck, Undo2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import { auth } from "@/lib/firebase/client";
import { confirmarCorreo, definirContrasena, mensajeAccion, recuperarCorreo, revisarEnlaceContrasena } from "@/lib/firebase/acciones-correo";
import { DESTINO_INGRESO, leerAccion, type AccionCorreo } from "@/lib/firebase/enlaces-correo";
import { validatePassword } from "@/lib/validators";

type Estado =
  | { fase: "revisando" }
  | { fase: "pendiente"; correo?: string }
  | { fase: "listo"; correo?: string }
  | { fase: "error"; mensaje: string };

const ENLACE_INVALIDO = "Este enlace no es válido. Ábrelo directamente desde el correo que te enviamos o solicita uno nuevo.";

/** Textos de cada acción; la invitación y el restablecimiento usan el mismo enlace de Firebase. */
function textos(accion: AccionCorreo) {
  if (accion.modo === "resetPassword" && accion.invitacion) return {
    etiqueta: "Activa tu cuenta", titulo: "Crea tu", destacado: "contraseña",
    descripcion: "Tu cuenta en Lavandería El Cobre ya está creada. Define tu contraseña para activarla y consultar tus pedidos.",
    boton: "Activar mi cuenta", listo: "¡Tu cuenta está activa!", detalle: "Ya puedes iniciar sesión con tu correo y la contraseña que acabas de crear.",
  };
  if (accion.modo === "resetPassword") return {
    etiqueta: "Seguridad de tu cuenta", titulo: "Restablece tu", destacado: "contraseña",
    descripcion: "Elige una contraseña nueva para tu cuenta. La anterior dejará de funcionar.",
    boton: "Guardar contraseña", listo: "Contraseña actualizada", detalle: "Ya puedes iniciar sesión con tu nueva contraseña.",
  };
  if (accion.modo === "recoverEmail") return {
    etiqueta: "Seguridad de tu cuenta", titulo: "Revertir cambio", destacado: "de correo",
    descripcion: "Si no pediste cambiar el correo de tu cuenta, vuelve a dejar tu dirección anterior.",
    boton: "Restaurar mi correo", listo: "Correo restaurado", detalle: "Te recomendamos cambiar tu contraseña por seguridad.",
  };
  return {
    etiqueta: "Verificación", titulo: "Confirma tu", destacado: "correo",
    descripcion: "Confirma que esta dirección es tuya para terminar de activar tu cuenta.",
    boton: "Confirmar mi correo", listo: "Correo confirmado", detalle: "Tu correo quedó verificado. Ya puedes continuar en el sitio.",
  };
}

const CAMPO = "w-full rounded-xl border border-stone-200 bg-stone-50/60 px-4 py-3.5 pr-12 text-sm font-semibold text-stone-900 placeholder:font-normal placeholder:text-stone-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/10";
const BOTON = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand px-7 py-3.5 text-sm font-bold text-white shadow-premium transition-shadow hover:shadow-lg disabled:opacity-50";

/**
 * Página propia para los enlaces que Firebase Auth envía por correo
 * (activar cuenta, restablecer contraseña, confirmar o restaurar correo).
 * Reemplaza la página genérica de Firebase cuando se configura como
 * "URL de acción personalizada" en la consola.
 */
function AccionContent() {
  const params = useSearchParams();
  // El origen solo existe en el navegador: en el servidor y durante la hidratación vale null.
  const origen = useSyncExternalStore(sinSuscripcion, () => window.location.origin, () => null);
  const accion = useMemo(() => origen ? leerAccion(new URLSearchParams(params.toString()), origen) : null, [params, origen]);
  if (!accion) return <Cargando />;
  return <Accion key={`${accion.modo}:${accion.codigo}`} accion={accion} />;
}

const sinSuscripcion = () => () => undefined;

function Cargando() {
  return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-brand-500" /></div>;
}

function Accion({ accion }: { accion: AccionCorreo }) {
  const t = textos(accion);
  const valido = accion.modo !== null && accion.codigo !== "";
  const [estado, setEstado] = useState<Estado>(() => !valido ? { fase: "error", mensaje: ENLACE_INVALIDO } : accion.modo === "resetPassword" ? { fase: "revisando" } : { fase: "pendiente" });
  const [nueva, setNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [visible, setVisible] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  // El enlace de contraseña se revisa al abrir (no lo consume) para mostrar el correo y detectar enlaces vencidos.
  useEffect(() => {
    if (!valido || accion.modo !== "resetPassword") return;
    let vigente = true;
    revisarEnlaceContrasena(auth, accion.codigo)
      .then(correo => { if (vigente) setEstado({ fase: "pendiente", correo }); })
      .catch(e => { if (vigente) setEstado({ fase: "error", mensaje: mensajeAccion(e) }); });
    return () => { vigente = false; };
  }, [valido, accion.modo, accion.codigo]);

  const chequeo = validatePassword(nueva);
  const coinciden = confirmacion.length > 0 && nueva === confirmacion;

  const ejecutar = async () => {
    if (enviando) return;
    setEnviando(true); setError("");
    try {
      if (accion.modo === "resetPassword") {
        await definirContrasena(auth, accion.codigo, nueva, confirmacion);
        setEstado(actual => ({ fase: "listo", correo: actual.fase === "pendiente" ? actual.correo : undefined }));
      } else if (accion.modo === "recoverEmail") {
        setEstado({ fase: "listo", correo: await recuperarCorreo(auth, accion.codigo) });
      } else {
        await confirmarCorreo(auth, accion.codigo);
        setEstado({ fase: "listo" });
      }
    } catch (e) {
      const code = (e as { code?: string } | null)?.code;
      // Un código vencido o ya usado no se puede reintentar: se muestra como error final.
      if (code === "auth/expired-action-code" || code === "auth/invalid-action-code" || code === "auth/user-disabled" || code === "auth/user-not-found") setEstado({ fase: "error", mensaje: mensajeAccion(e) });
      else setError(mensajeAccion(e));
    } finally { setEnviando(false); }
  };

  const Icono = accion.modo === "resetPassword" ? KeyRound : accion.modo === "recoverEmail" ? Undo2 : MailCheck;

  return <>
    <Navbar paginaInterior />
    <main className="relative isolate min-h-screen overflow-hidden pb-16 pt-32 text-stone-900 sm:pb-24 sm:pt-40">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[700px] bg-gradient-to-b from-brand-50/90 via-copper-50/50 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-40 -z-10 h-80 w-80 rounded-full bg-copper-100/60 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-20 -z-10 h-72 w-72 rounded-full bg-brand-100/50 blur-3xl" />

      <div className="mx-auto grid max-w-5xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-14 lg:px-8">
        <header className="space-y-5 lg:pt-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/70 px-3.5 py-2 text-[11px] font-bold uppercase tracking-widest text-brand-700"><Icono className="h-4 w-4" />{t.etiqueta}</span>
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{t.titulo} <span className="text-brand-600">{t.destacado}</span></h1>
          <div className="h-1 w-20 rounded-full bg-brand-500" />
          <p className="max-w-md text-base leading-relaxed text-stone-600">{t.descripcion}</p>
          <div className="glass-card flex max-w-md items-start gap-3 rounded-2xl bg-white/60 p-5 shadow-premium">
            <span className="rounded-xl bg-brand-50 p-2.5 text-brand-600"><ShieldCheck className="h-5 w-5" /></span>
            <div><p className="text-sm font-bold">Enlace de un solo uso</p><p className="mt-1 text-xs leading-relaxed text-stone-500">Por tu seguridad, este enlace funciona una vez y vence pasado un tiempo. Nunca te pediremos tu contraseña por teléfono ni por correo.</p></div>
          </div>
        </header>

        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} aria-live="polite" className="glass-card rounded-3xl bg-white/75 p-6 shadow-premium backdrop-blur-lg sm:p-8">
          {estado.fase === "revisando" && <p role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-stone-500"><Loader2 className="h-5 w-5 animate-spin text-brand-600" />Revisando tu enlace…</p>}

          {estado.fase === "error" && <div className="space-y-6 py-6 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500"><AlertCircle className="h-7 w-7" /></span>
            <div className="space-y-2"><h2 className="text-xl font-extrabold">No pudimos usar este enlace</h2><p role="alert" className="text-sm leading-relaxed text-stone-600">{estado.mensaje}</p></div>
            <Link href={DESTINO_INGRESO} className={BOTON}>Ir a iniciar sesión<ArrowRight className="h-4 w-4" /></Link>
            <p className="text-xs text-stone-500">En el inicio de sesión puedes pedir un enlace nuevo con «¿Olvidaste tu contraseña?».</p>
          </div>}

          {estado.fase === "pendiente" && accion.modo === "resetPassword" && <form onSubmit={e => { e.preventDefault(); void ejecutar(); }} className="space-y-5">
            <div className="space-y-1"><h2 className="text-lg font-extrabold">{accion.invitacion ? "Tu nueva cuenta" : "Nueva contraseña"}</h2>{estado.correo && <p className="break-all text-sm text-stone-500">Cuenta: <strong className="font-bold text-stone-800">{estado.correo}</strong></p>}</div>
            {/* Campo de usuario oculto para que los gestores de contraseñas asocien la clave al correo correcto. */}
            {estado.correo && <input type="email" name="username" autoComplete="username" value={estado.correo} readOnly hidden />}
            <div className="space-y-2">
              <label htmlFor="nueva" className="text-xs font-bold uppercase tracking-wider text-stone-600">Contraseña</label>
              <div className="relative">
                <input id="nueva" type={visible ? "text" : "password"} autoComplete="new-password" required autoFocus value={nueva} onChange={e => { setNueva(e.target.value); setError(""); }} placeholder="Mínimo 8 caracteres" className={CAMPO} aria-describedby="nueva-ayuda" />
                <button type="button" onClick={() => setVisible(v => !v)} aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-stone-400 hover:text-stone-700">{visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
              <ul id="nueva-ayuda" className="grid grid-cols-1 gap-1 text-[11px] font-semibold sm:grid-cols-3">
                {[["8 caracteres", nueva.length >= 8], ["Una letra", /[a-zA-Z]/.test(nueva)], ["Un número", /\d/.test(nueva)]].map(([texto, ok]) => <li key={String(texto)} className={`flex items-center gap-1.5 ${ok ? "text-green-600" : "text-stone-400"}`}><CheckCircle2 className="h-3.5 w-3.5" />{texto}</li>)}
              </ul>
            </div>
            <div className="space-y-2">
              <label htmlFor="confirmacion" className="text-xs font-bold uppercase tracking-wider text-stone-600">Repite la contraseña</label>
              <input id="confirmacion" type={visible ? "text" : "password"} autoComplete="new-password" required value={confirmacion} onChange={e => { setConfirmacion(e.target.value); setError(""); }} className={CAMPO} />
              {confirmacion && !coinciden && <p className="text-[11px] font-semibold text-red-500">Las contraseñas no coinciden.</p>}
            </div>
            {error && <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
            <button type="submit" disabled={enviando || !chequeo.valid || !coinciden} className={BOTON}>{enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}{t.boton}</button>
          </form>}

          {estado.fase === "pendiente" && accion.modo !== "resetPassword" && <div className="space-y-6 py-4 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><Icono className="h-7 w-7" /></span>
            <p className="text-sm leading-relaxed text-stone-600">{t.descripcion}</p>
            {error && <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-left text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
            {/* La acción espera un clic: los filtros de correo que abren enlaces no consumen el código. */}
            <button type="button" onClick={() => void ejecutar()} disabled={enviando} className={BOTON}>{enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icono className="h-4 w-4" />}{t.boton}</button>
          </div>}

          {estado.fase === "listo" && <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6 py-6 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-500"><CheckCircle2 className="h-9 w-9" /></span>
            <div className="space-y-2"><h2 className="text-2xl font-extrabold">{t.listo}</h2><p className="text-sm leading-relaxed text-stone-600">{t.detalle}</p>{estado.correo && <p className="break-all text-sm font-bold text-stone-800">{estado.correo}</p>}</div>
            <Link href={accion.destino} className={BOTON}>{accion.modo === "resetPassword" ? "Iniciar sesión" : "Continuar"}<ArrowRight className="h-4 w-4" /></Link>
          </motion.div>}
        </motion.section>
      </div>
    </main>
  </>;
}

/** `/cuenta/accion`: envuelve el contenido en `Suspense` porque lee parámetros de búsqueda. */
export default function AccionCuentaPage() {
  return <Suspense fallback={<Cargando />}><AccionContent /></Suspense>;
}
