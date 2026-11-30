"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { signOut } from "firebase/auth";
import { Menu, X, LogIn, Package, CheckCircle2, Lock, Mail, User, IdCard, MapPin, AlertCircle, Search, MailCheck, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { auth, dataConnect } from "@/lib/firebase/client";
import { TipoCliente } from "@/src/dataconnect-generated";
import { cleanRut, formatRut, isValidRut, validatePassword } from "@/lib/validators";
import { mapAuthError } from "@/lib/firebase/errors";
import {
  completarRegistroCliente,
  registerPublicClient,
  requestPasswordReset,
  resolverIngreso,
  signInAndResolveLanding,
  type ResultadoIngreso,
} from "@/lib/firebase/auth-flows";
import {
  validateClientCompletion,
  validateLogin,
  validatePasswordReset,
  validatePublicClientRegistration,
} from "@/lib/auth-validation";
import GlassSelect from "@/components/ui/GlassSelect";
import TelefonoInput from "@/components/ui/TelefonoInput";
import AutorizacionDatos, { useAvisoPublicado } from "@/components/privacidad/AutorizacionDatos";
import AceptacionTerminos from "@/components/privacidad/AceptacionTerminos";
import { VERSION_PRIVACIDAD, VERSION_TERMINOS } from "@/lib/privacidad/modelo";
import { enviarVerificacion } from "@/lib/firebase/verificacion";
import { leerRegistroPendiente } from "@/lib/registro-pendiente";
import { cerrarSesionRecordadaVencida, DIAS_SESION_RECORDADA } from "@/lib/firebase/sesion-recordada";
import { esCredencialInvalida, estadoIntentos, formatoEspera, limpiarIntentosIngreso, registrarFalloIngreso } from "@/lib/firebase/intentos-ingreso";

const MENSAJE_BLOQUEO = "Por seguridad, el ingreso quedó bloqueado por varios intentos fallidos. Espera a que termine la cuenta regresiva o restablece tu contraseña con «¿Olvidaste tu contraseña?».";

const tipoClienteOptions = [
  { value: TipoCliente.PARTICULAR, label: "Particular" },
  { value: TipoCliente.HOTEL, label: "Empresa / Hotel" },
];

/**
 * Barra de navegación pública fija con acceso a seguimiento de comandas y flujo completo
 * de autenticación (ingreso, registro público de clientes, verificación de correo y recuperación).
 *
 * @param props.paginaInterior - Cuando es `true`, prefija `/` en los anclajes `#seccion` para navegar de vuelta a la landing desde páginas internas (p. ej. legales).
 */
export default function Navbar({ paginaInterior = false }: { paginaInterior?: boolean } = {}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  // El modal de seguimiento solo captura el código y redirige al portal público `/seguimiento`.
  const [trackingCode, setTrackingCode] = useState("");
  const [trackingError, setTrackingError] = useState("");

  const openTracking = () => {
    setIsOpen(false);
    setTrackingCode("");
    setTrackingError("");
    setIsTrackingOpen(true);
  };

  const handleTrackingSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingCode.trim()) {
      setTrackingError("Por favor ingresa un código de seguimiento.");
      return;
    }
    setIsTrackingOpen(false);
    router.push(`/seguimiento?codigo=${encodeURIComponent(trackingCode.trim())}`);
  };

  // Vistas del flujo de acceso:
  // "verificar": la cuenta espera la verificación del correo.
  // "completar": correo verificado, falta crear el perfil de cliente.
  const [authView, setAuthView] = useState<"login" | "register" | "forgot" | "verificar" | "completar">("login");
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [correoPendiente, setCorreoPendiente] = useState("");
  const [authInfo, setAuthInfo] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [recordarSesion, setRecordarSesion] = useState(false);
  const [comprobandoSesion, setComprobandoSesion] = useState(false);
  // Bloqueo progresivo tras contraseñas incorrectas (ver intentos-ingreso.ts).
  const [bloqueoIngreso, setBloqueoIngreso] = useState<number | null>(() => estadoIntentos().bloqueadoHasta);
  const [reloj, setReloj] = useState(() => Date.now());
  const [authName, setAuthName] = useState("");
  const [authConfirmPass, setAuthConfirmPass] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);
  const verificandoRef = useRef(false);
  const forgotTimerRef = useRef<number | null>(null);
  const [autorizaDatos, setAutorizaDatos] = useState(false);
  const avisoPublicado = useAvisoPublicado();
  const [authError, setAuthError] = useState("");

  // Campos exclusivos de registro y completado. El registro público siempre
  // crea cuentas de tipo "cliente" — el resto de roles se crean desde la intranet.
  const [authApellido, setAuthApellido] = useState("");
  const [authRut, setAuthRut] = useState("");
  const [authTelefono, setAuthTelefono] = useState("");
  const [authDireccion, setAuthDireccion] = useState("");
  const [authTipoCliente, setAuthTipoCliente] = useState<TipoCliente | "">("");

  const rutDigits = cleanRut(authRut);
  const rutTouched = rutDigits.length > 0;
  const rutValid = rutTouched && isValidRut(authRut);
  const passwordCheck = validatePassword(authPassword);

  const resetRegisterFields = () => {
    setAutorizaDatos(false);
    setAceptaTerminos(false);
    setAuthName("");
    setAuthApellido("");
    setAuthRut("");
    setAuthTelefono("");
    setAuthDireccion("");
    setAuthTipoCliente("");
    setAuthConfirmPass("");
    setAuthPassword("");
  };

  // Abrir el modal de acceso automáticamente cuando se llega con ?login=1
  // (usado por el portal público de seguimiento: "Crear cuenta / Iniciar sesión").
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("login") !== "1") return;
    let vigente = true;
    const timeoutId = window.setTimeout(() => {
      setIsLoginOpen(true);
      setAuthView(params.get("registro") === "1" ? "register" : "login");
    }, 0);
    // Al volver desde el enlace de verificación la sesión sigue abierta:
    // se retoma el registro o el ingreso donde quedó.
    void auth.authStateReady().then(async () => {
      if (!vigente || !auth.currentUser) return;
      try { await continuarIngreso(await resolverIngreso({ auth, dataConnect }), true); }
      catch { /* Se mantiene el formulario de ingreso. */ }
    });
    return () => { vigente = false; window.clearTimeout(timeoutId); };
    // Solo debe evaluarse al montar para leer los query params iniciales y retomar el flujo una sola vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cuenta regresiva del bloqueo por intentos fallidos.
  useEffect(() => {
    if (!bloqueoIngreso) return;
    const intervalo = window.setInterval(() => {
      const ahora = Date.now();
      setReloj(ahora);
      if (ahora >= bloqueoIngreso) { setBloqueoIngreso(null); setAuthError(""); }
    }, 1000);
    return () => window.clearInterval(intervalo);
  }, [bloqueoIngreso]);
  const esperaIngreso = bloqueoIngreso && bloqueoIngreso > reloj ? bloqueoIngreso - reloj : 0;

  // Bloquea el scroll del documento mientras haya un modal abierto.
  useEffect(() => {
    if (isLoginOpen || isTrackingOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isLoginOpen, isTrackingOpen]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const entrar = (ruta: string) => {
    setAuthSuccess(true);
    setTimeout(() => {
      setIsLoginOpen(false);
      setAuthSuccess(false);
      setAuthEmail("");
      setAuthPassword("");
      resetRegisterFields();
      router.push(ruta);
    }, 1200);
  };

  /** Lleva el modal al paso que corresponde según el estado de la cuenta. */
  async function continuarIngreso(resultado: ResultadoIngreso, silencioso = false) {
    if (resultado.tipo === "landing") { setAuthView("login"); entrar(resultado.ruta); return; }
    setCorreoPendiente(resultado.email);
    setIsLoginOpen(true);
    if (resultado.tipo === "verificar") { setAuthView("verificar"); return; }
    const uid = auth.currentUser?.uid;
    const pendiente = uid ? leerRegistroPendiente(uid) : null;
    if (pendiente) {
      // Datos y aceptación ingresados al registrarse: se termina la cuenta.
      try {
        setAuthView("completar");
        const ruta = await completarRegistroCliente({ auth, dataConnect }, { ...pendiente, tipoCliente: pendiente.tipoCliente as TipoCliente, aceptaTerminos: true, autorizaDatos: true });
        entrar(ruta);
        return;
      } catch (err) {
        if (!silencioso) setAuthError(mapAuthError(err));
        setAuthName(pendiente.nombre); setAuthApellido(pendiente.apellido); setAuthRut(formatRut(pendiente.rut));
        setAuthTelefono(pendiente.telefono); setAuthDireccion(pendiente.direccion); setAuthTipoCliente(pendiente.tipoCliente as TipoCliente);
      }
    }
    setAuthView("completar");
  }

  const comprobarVerificacion = useCallback(async (manual: boolean) => {
    if (verificandoRef.current) return;
    const user = auth.currentUser;
    if (!user) { setAuthView("login"); return; }
    verificandoRef.current = true;
    try {
      await user.reload().catch(() => undefined);
      if (!user.emailVerified) {
        if (manual) setAuthError("Aún no vemos tu correo verificado. Abre el enlace que te enviamos y vuelve a intentarlo.");
        return;
      }
      setAuthError("");
      setAuthLoading(true);
      try { await continuarIngreso(await resolverIngreso({ auth, dataConnect })); }
      catch (err) { setAuthError(mapAuthError(err)); }
      finally { setAuthLoading(false); }
    } finally {
      verificandoRef.current = false;
    }
    // `continuarIngreso` se recrea en cada render, pero aquí solo se invoca tras verificar correo con setters estables.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cancela el retorno automático desde "forgot" al cerrar el modal, cambiar de vista o desmontar.
  useEffect(() => {
    if (!isLoginOpen || authView !== "forgot") {
      if (forgotTimerRef.current !== null) {
        window.clearTimeout(forgotTimerRef.current);
        forgotTimerRef.current = null;
      }
    }
    return () => {
      if (forgotTimerRef.current !== null) {
        window.clearTimeout(forgotTimerRef.current);
        forgotTimerRef.current = null;
      }
    };
  }, [isLoginOpen, authView]);

  // Mientras se espera la verificación, se revisa cada pocos segundos.
  useEffect(() => {
    if (!isLoginOpen || authView !== "verificar" || authSuccess) return;
    const intervalo = window.setInterval(() => { void comprobarVerificacion(false); }, 5000);
    return () => window.clearInterval(intervalo);
  }, [isLoginOpen, authView, authSuccess, comprobarVerificacion]);

  const reenviarVerificacion = async () => {
    setAuthError(""); setAuthInfo("");
    try {
      if (!auth.currentUser) throw new Error("Sin sesión");
      await enviarVerificacion(auth.currentUser);
      setAuthInfo(`Te enviamos un nuevo enlace a ${correoPendiente}.`);
    } catch (err) {
      // Firebase limita los reenvíos seguidos: el enlace anterior sigue sirviendo,
      // así que no se muestra como error.
      if ((err as { code?: string } | null)?.code === "auth/too-many-requests") {
        setAuthInfo("Ya te enviamos un enlace hace poco y sigue sirviendo. Revisa tu bandeja de entrada y spam; podrás pedir otro en unos minutos.");
      } else {
        setAuthError(mapAuthError(err));
      }
    }
  };

  const usarOtraCuenta = async () => {
    await signOut(auth).catch(() => undefined);
    setAuthError(""); setAuthInfo(""); setCorreoPendiente("");
    setAuthView("login");
  };

  const abrirModalIngreso = () => {
    setIsLoginOpen(true);
    setAuthView("login");
    setAuthError("");
    setAuthSuccess(false);
  };

  /**
   * "Iniciar sesión": con una sesión vigente (por ejemplo, recordada) va
   * directo a la vista del rol sin pasar por el modal.
   */
  const abrirIngreso = async () => {
    setIsOpen(false);
    if (comprobandoSesion) return;
    setComprobandoSesion(true);
    try {
      await auth.authStateReady();
      await cerrarSesionRecordadaVencida(auth);
      if (!auth.currentUser) { abrirModalIngreso(); return; }
      const resultado = await resolverIngreso({ auth, dataConnect });
      if (resultado.tipo === "landing") { router.push(resultado.ruta); return; }
      await continuarIngreso(resultado);
    } catch (err) {
      abrirModalIngreso();
      setAuthError(mapAuthError(err));
    } finally {
      setComprobandoSesion(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authLoading) return;
    setAuthError("");
    setAuthInfo("");

    if (authView === "verificar") {
      await comprobarVerificacion(true);
      return;
    }
    if (authView === "completar") {
      const datos = {
        nombre: authName, apellido: authApellido, rut: authRut, telefono: authTelefono, direccion: authDireccion,
        tipoCliente: authTipoCliente, aceptaTerminos, versionTerminos: VERSION_TERMINOS, autorizaDatos, versionPrivacidad: VERSION_PRIVACIDAD,
      };
      const validationError = validateClientCompletion(datos);
      if (validationError) { setAuthError(validationError); return; }
      setAuthLoading(true);
      try { entrar(await completarRegistroCliente({ auth, dataConnect }, datos)); }
      catch (err) { setAuthError(mapAuthError(err)); }
      finally { setAuthLoading(false); }
      return;
    }

    if (authView === "login") {
      const validationError = validateLogin(authEmail, authPassword);
      if (validationError) {
        setAuthError(validationError);
        return;
      }
      const vigente = estadoIntentos();
      if (vigente.bloqueadoHasta) {
        setBloqueoIngreso(vigente.bloqueadoHasta);
        setReloj(Date.now());
        setAuthError(MENSAJE_BLOQUEO);
        return;
      }
      setAuthLoading(true);
      try {
        // Cada rol es redirigido a su vista; una cuenta sin verificar o sin
        // perfil continúa en el paso que le falta.
        const resultado = await signInAndResolveLanding({ auth, dataConnect }, authEmail, authPassword, recordarSesion);
        limpiarIntentosIngreso();
        setAuthLoading(false);
        setAuthPassword("");
        await continuarIngreso(resultado);
      } catch (err) {
        setAuthLoading(false);
        setAuthPassword("");
        // La contraseña fue correcta aunque después fallara otro paso (p. ej. cuenta inactiva).
        if (auth.currentUser) { limpiarIntentosIngreso(); setAuthError(mapAuthError(err)); return; }
        const intento = registrarFalloIngreso(err);
        setReloj(Date.now());
        setBloqueoIngreso(intento.bloqueadoHasta);
        if (intento.bloqueadoHasta) setAuthError(MENSAJE_BLOQUEO);
        else if (esCredencialInvalida(err) && intento.restantes > 0 && intento.restantes <= 2) {
          setAuthError(`Correo o contraseña incorrectos. Te ${intento.restantes === 1 ? "queda 1 intento" : `quedan ${intento.restantes} intentos`} antes de un bloqueo temporal.`);
        } else setAuthError(mapAuthError(err));
      }
    } else if (authView === "register") {
      const registration = {
        nombre: authName,
        apellido: authApellido,
        rut: authRut,
        telefono: authTelefono,
        email: authEmail,
        direccion: authDireccion,
        tipoCliente: authTipoCliente,
        password: authPassword,
        confirmPassword: authConfirmPass,
        aceptaTerminos, versionTerminos: VERSION_TERMINOS,
        autorizaDatos, versionPrivacidad: VERSION_PRIVACIDAD,
      };
      const validationError = validatePublicClientRegistration(registration);
      if (validationError) {
        setAuthError(validationError);
        return;
      }

      setAuthLoading(true);
      try {
        const aviso = await fetch("/api/privacidad/configuracion", { cache: "no-store" });
        const legal = aviso.ok ? await aviso.json() : null;
        if (!legal?.publicada || legal.version !== VERSION_PRIVACIDAD) throw new Error("El aviso de privacidad aún no está publicado.");
        const { email, correoEnviado } = await registerPublicClient({ auth, dataConnect }, registration);

        setAuthLoading(false);
        setAuthPassword("");
        setAuthConfirmPass("");
        setCorreoPendiente(email);
        setAuthView("verificar");
        // A veces el envío no se confirma aunque el correo sí sale: no se trata como error.
        if (!correoEnviado) setAuthInfo("No pudimos confirmar el envío del correo. Revisa tu bandeja de entrada y spam; si en unos minutos no llega, usa \"Reenviar correo\".");
      } catch (err) {
        setAuthLoading(false);
        setAuthError(mapAuthError(err));
      }
    } else if (authView === "forgot") {
      const validationError = validatePasswordReset(authEmail);
      if (validationError) {
        setAuthError(validationError);
        return;
      }
      setAuthLoading(true);
      try {
        await requestPasswordReset(auth, authEmail);
        setAuthLoading(false);
        setAuthSuccess(true);
        if (forgotTimerRef.current !== null) window.clearTimeout(forgotTimerRef.current);
        forgotTimerRef.current = window.setTimeout(() => {
          forgotTimerRef.current = null;
          setAuthView("login");
          setAuthSuccess(false);
        }, 3000);
      } catch (err) {
        setAuthLoading(false);
        setAuthError(mapAuthError(err));
      }
    }
  };

  const navLinks = [
    { name: "Inicio", href: "#inicio" },
    { name: "Nosotros", href: "#nosotros" },
    { name: "Servicios", href: "#servicios" },
    { name: "Maquinaria", href: "#maquinaria" },
    { name: "Recepción", href: "#recepcion" },
    { name: "Contacto", href: "#contacto" },
  ].map(link => ({ ...link, href: paginaInterior ? `/${link.href}` : link.href }));

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-300 ${
          scrolled 
            ? "glass-nav border-brand-500/12 bg-white/60 backdrop-blur-2xl backdrop-saturate-150 py-3" 
            : "border-transparent bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0 flex items-center">
              <a
                href={paginaInterior ? "/#inicio" : "#inicio"}
                className="flex items-center gap-3"
              >
                <Image
                  src="/logo.webp"
                  alt="Logo Lavandería El Cobre"
                  width={48}
                  height={48}
                  className="h-11 w-auto object-contain"
                  priority
                />
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-stone-900 font-display flex flex-col sm:flex-row sm:gap-1.5 leading-none">
                  <span>Lavandería</span>
                  <span className="text-brand-500">El Cobre</span>
                </span>
              </a>
            </div>

            <div className="hidden xl:flex items-center gap-8">
              <div className="flex items-baseline gap-6">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="whitespace-nowrap text-stone-700 hover:text-brand-650 font-medium transition-colors duration-200 text-sm relative group"
                  >
                    {link.name}
                    <span className="absolute bottom-[-4px] left-0 w-0 h-0.5 bg-brand-500 transition-all duration-300 group-hover:w-full" />
                  </a>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={openTracking}
                  className="whitespace-nowrap flex items-center justify-center gap-2 bg-white border border-stone-250 text-stone-700 hover:border-stone-400 hover:text-stone-900 px-4 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all duration-200 hover:scale-[1.02] cursor-pointer"
                >
                  <Package className="w-4 h-4 text-stone-500" />
                  <span>Seguimiento</span>
                </button>

                <button
                  onClick={() => { void abrirIngreso(); }}
                  disabled={comprobandoSesion}
                  aria-busy={comprobandoSesion}
                  className="whitespace-nowrap flex items-center justify-center gap-2 bg-gradient-brand text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-premium hover:shadow-lg transition-all duration-200 hover:scale-[1.02] cursor-pointer"
                >
                  {comprobandoSesion ? <RefreshCw className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                  <span>Iniciar Sesión</span>
                </button>
              </div>
            </div>

            <div className="xl:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center p-2 rounded-lg text-stone-750 hover:text-brand-600 focus:outline-none transition-colors"
              >
                <span className="sr-only">Abrir menú</span>
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="xl:hidden w-full max-w-full glass-nav bg-white/60 backdrop-blur-2xl backdrop-saturate-150 border-b border-brand-500/12 overflow-hidden"
            >
              <div className="max-w-7xl mx-auto px-4 pt-2 pb-6 space-y-3 sm:px-6">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-semibold text-stone-850 hover:bg-brand-50 hover:text-brand-600 transition-all"
                  >
                    {link.name}
                  </a>
                ))}
                <div className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-3 px-3">
                  <button
                    onClick={openTracking}
                    className="w-full min-w-0 flex items-center justify-center gap-2 bg-white border border-stone-250 text-stone-700 py-3 px-4 rounded-xl font-bold text-sm shadow-sm"
                  >
                    <Package className="w-4 h-4 shrink-0 text-stone-500" />
                    <span>Seguimiento</span>
                  </button>
                  <button
                    onClick={() => { void abrirIngreso(); }}
                    disabled={comprobandoSesion}
                    aria-busy={comprobandoSesion}
                    className="w-full min-w-0 flex items-center justify-center gap-2 bg-gradient-brand text-white py-3 px-4 rounded-xl font-bold text-sm shadow-sm"
                  >
                    {comprobandoSesion ? <RefreshCw className="w-4 h-4 shrink-0 animate-spin" /> : <LogIn className="w-4 h-4 shrink-0" />}
                    <span>Iniciar Sesión</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <AnimatePresence>
        {isTrackingOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTrackingOpen(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="glass-modal bg-white/70 backdrop-blur-2xl backdrop-saturate-150 rounded-3xl p-6 sm:p-8 w-full max-w-md border border-white/60 relative z-10"
            >
              <button
                onClick={() => setIsTrackingOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-brand-50 text-brand-650 rounded-2xl">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-stone-900">Seguimiento de Pedido</h3>
                    <p className="text-xs text-stone-500">Ingresa tu código para conocer el estado actual</p>
                  </div>
                </div>

                <form onSubmit={handleTrackingSearch} className="space-y-4">
                  {trackingError && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl">
                      {trackingError}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        autoFocus
                        placeholder="Ej: ELCOBRE-14r3 o 14r3"
                        value={trackingCode}
                        onChange={(e) => {
                          setTrackingCode(e.target.value);
                          if (trackingError) setTrackingError("");
                        }}
                        className="w-full pl-4 pr-10 py-3.5 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-850 font-bold placeholder-stone-400 focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-sm"
                      />
                      <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                    <button
                      type="submit"
                      className="bg-gradient-brand text-white font-bold px-6 rounded-xl text-sm shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shrink-0"
                    >
                      Buscar
                    </button>
                  </div>
                  <p className="text-[11px] text-stone-400 text-center">
                    Serás dirigido al portal de seguimiento con el estado de tus prendas.
                  </p>
                </form>
              </div>
            </motion.div>
          </div>
        )}

        {isLoginOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLoginOpen(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="glass-modal bg-white/70 backdrop-blur-2xl backdrop-saturate-150 rounded-3xl p-6 sm:p-8 w-full max-w-md border border-white/60 relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setIsLoginOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6">
                <div className="flex flex-col items-center text-center space-y-3">
                  <Image
                    src="/logo.webp"
                    alt="Logo Lavandería El Cobre"
                    width={50}
                    height={50}
                    className="h-12 w-auto object-contain"
                  />
                  <h3 className="text-xl font-extrabold text-stone-900 font-display">
                    {authView === "login" && "Iniciar Sesión"}
                    {authView === "register" && "Crear cuenta de cliente"}
                    {authView === "forgot" && "Recuperar Contraseña"}
                    {authView === "verificar" && "Verifica tu correo"}
                    {authView === "completar" && "Termina de crear tu cuenta"}
                  </h3>
                  <p className="text-xs text-stone-500 max-w-xs leading-normal">
                    {authView === "login" && "Ingresa tus datos para acceder a tu intranet de lavandería."}
                    {authView === "register" && "Crea tu cuenta de cliente particular o empresa para revisar tus pedidos e historial."}
                    {authView === "forgot" && "Ingresa tu correo y te enviaremos un enlace de recuperación."}
                    {authView === "verificar" && "Tu cuenta se termina de crear cuando confirmas que el correo es tuyo."}
                    {authView === "completar" && "Tu correo está verificado. Completa tus datos para acceder a tus pedidos."}
                  </p>
                </div>

                <AnimatePresence mode="wait">
                  {authSuccess ? (
                    <motion.div
                      key="auth-success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="py-8 text-center space-y-4 flex flex-col items-center justify-center"
                    >
                      <CheckCircle2 className="w-12 h-12 text-green-500 animate-bounce" />
                      <div>
                        <h4 className="text-lg font-bold text-stone-900">
                          {authView === "login" && "¡Acceso Exitoso!"}
                          {authView === "register" && "¡Registro Completado!"}
                          {authView === "forgot" && "¡Enlace Enviado!"}
                          {authView === "completar" && "¡Cuenta creada!"}
                        </h4>
                        <p className="text-xs text-stone-500 mt-1 max-w-[240px] mx-auto">
                          {authView === "login" && "Redireccionando a tu intranet..."}
                          {authView === "register" && "Ya puedes iniciar sesión con tu cuenta."}
                          {authView === "forgot" && "Revisa tu bandeja de entrada o carpeta de spam."}
                          {authView === "completar" && "Redireccionando a tu cuenta..."}
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key={authView}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      onSubmit={handleAuthSubmit}
                      className="space-y-4"
                      noValidate // Desactiva tooltips nativos para mostrar validaciones personalizadas en el bloque `role="alert"`.
                    >
                      {authError && (
                        <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-755 text-xs font-semibold rounded-xl">
                          {authError}
                        </div>
                      )}
                      {authInfo && (
                        <div role="status" className="p-3 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold rounded-xl">
                          {authInfo}
                        </div>
                      )}

                      {authView === "verificar" && (
                        <div className="space-y-3 rounded-2xl border border-brand-100 bg-brand-50/50 p-4 text-xs leading-relaxed text-stone-600">
                          <p className="flex items-start gap-2.5"><MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" /><span>Enviamos un enlace de verificación a <strong className="break-all text-stone-800">{correoPendiente || "tu correo"}</strong>. Ábrelo desde tu correo; esta ventana continuará sola en cuanto lo confirmes.</span></p>
                          <p className="text-stone-500">Si no lo ves, revisa la carpeta de spam o pide un nuevo enlace.</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
                            <button type="button" onClick={() => void reenviarVerificacion()} className="inline-flex items-center gap-1.5 font-bold text-brand-700 underline underline-offset-4"><RefreshCw className="h-3.5 w-3.5" />Reenviar correo</button>
                            <button type="button" onClick={() => void usarOtraCuenta()} className="font-semibold text-stone-500 underline underline-offset-4">Usar otra cuenta</button>
                          </div>
                        </div>
                      )}

                      {authView === "completar" && correoPendiente && (
                        <p className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-xs font-semibold text-green-700"><CheckCircle2 className="h-4 w-4 shrink-0" /><span className="break-all">Correo verificado: {correoPendiente}</span></p>
                      )}

                      {(authView === "register" || authView === "completar") && (
                        <>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Nombre</label>
                              <div className="relative">
                                <input
                                  type="text"
                                  placeholder="Juan"
                                  value={authName}
                                  onChange={(e) => setAuthName(e.target.value)}
                                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-850 placeholder-stone-400 focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                                />
                                <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Apellido</label>
                              <input
                                type="text"
                                placeholder="Pérez"
                                value={authApellido}
                                onChange={(e) => setAuthApellido(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-850 placeholder-stone-400 focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Tipo de Cliente</label>
                            <GlassSelect
                              value={authTipoCliente}
                              onChange={(value) => setAuthTipoCliente(value as TipoCliente)}
                              ariaLabel="Tipo de cliente"
                              placeholder="Selecciona un tipo de cliente"
                              options={tipoClienteOptions}
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">RUT</label>
                            <div className="relative">
                              <input
                                type="text"
                                placeholder="12.345.678-9"
                                value={authRut}
                                onChange={(e) => setAuthRut(formatRut(e.target.value))}
                                className={`w-full pl-10 pr-9 py-3 rounded-xl border bg-stone-50/50 text-stone-850 placeholder-stone-400 focus:outline-none focus:bg-white transition-all text-sm font-medium ${
                                  rutTouched ? (rutValid ? "border-green-300 focus:border-green-500" : "border-red-300 focus:border-red-500") : "border-stone-200 focus:border-brand-500"
                                }`}
                              />
                              <IdCard className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                              {rutTouched && (
                                rutValid ? (
                                  <CheckCircle2 className="w-4 h-4 text-green-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
                                ) : (
                                  <AlertCircle className="w-4 h-4 text-red-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
                                )
                              )}
                            </div>
                            {rutTouched && (
                              <p className={`text-[11px] font-semibold ${rutValid ? "text-green-600" : "text-red-500"}`}>
                                {rutValid ? "RUT válido" : "RUT inválido"}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="registro-telefono" className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Teléfono (opcional)</label>
                            <TelefonoInput id="registro-telefono" variante="claro" value={authTelefono} onChange={setAuthTelefono} />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Dirección</label>
                            <div className="relative">
                              <input
                                type="text"
                                placeholder="Av. Siempre Viva 123, Calama"
                                value={authDireccion}
                                onChange={(e) => setAuthDireccion(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-850 placeholder-stone-400 focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                              />
                              <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            </div>
                          </div>
                        </>
                      )}

                      {authView !== "verificar" && authView !== "completar" && <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Correo Electrónico</label>
                        <div className="relative">
                          <input
                            type="email"
                            placeholder="correo@ejemplo.com"
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-850 placeholder-stone-400 focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                          />
                          <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>}

                      {(authView === "login" || authView === "register") && (
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Contraseña</label>
                          <div className="relative">
                            <input
                              type="password"
                              placeholder="••••••••"
                              value={authPassword}
                              onChange={(e) => setAuthPassword(e.target.value)}
                              className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-stone-50/50 text-stone-850 placeholder-stone-400 focus:outline-none focus:bg-white transition-all text-sm font-medium ${
                                authView === "register" && authPassword
                                  ? (passwordCheck.valid ? "border-green-300 focus:border-green-500" : "border-red-300 focus:border-red-500")
                                  : "border-stone-200 focus:border-brand-500"
                              }`}
                            />
                            <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          </div>
                          {authView === "register" && authPassword && (
                            <p className={`text-[11px] font-semibold ${passwordCheck.valid ? "text-green-600" : "text-red-500"}`}>
                              {passwordCheck.message}
                            </p>
                          )}
                        </div>
                      )}

                      {authView === "login" && (
                        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-stone-600">
                          <input
                            type="checkbox"
                            checked={recordarSesion}
                            onChange={(e) => setRecordarSesion(e.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
                          />
                          <span>
                            <span className="font-semibold text-stone-700">Mantener la sesión iniciada</span>
                            <span className="block text-[11px] text-stone-500">Hasta {DIAS_SESION_RECORDADA} días, aunque cierres el navegador. No lo marques en equipos compartidos.</span>
                          </span>
                        </label>
                      )}

                      {authView === "register" && (
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Confirmar Contraseña</label>
                          <div className="relative">
                            <input
                              type="password"
                              placeholder="••••••••"
                              value={authConfirmPass}
                              onChange={(e) => setAuthConfirmPass(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-850 placeholder-stone-400 focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                            />
                            <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          </div>
                          {authConfirmPass && authConfirmPass !== authPassword && (
                            <p className="text-[11px] font-semibold text-red-500">Las contraseñas no coinciden</p>
                          )}
                        </div>
                      )}

                      {(authView === "register" || authView === "completar") && <>
                        <AceptacionTerminos aceptada={aceptaTerminos} onChange={setAceptaTerminos} disabled={!avisoPublicado} />
                        <AutorizacionDatos finalidad="cuenta" aceptada={autorizaDatos} onChange={setAutorizaDatos} publicada={avisoPublicado} />
                      </>}
                      <button
                        type="submit"
                        disabled={authLoading || (authView === "login" && esperaIngreso > 0) || ((authView === "register" || authView === "completar") && (!avisoPublicado || !autorizaDatos || !aceptaTerminos))}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-brand text-white py-3 rounded-xl font-bold text-sm shadow-premium hover:shadow-lg disabled:opacity-50 transition-all duration-200 hover:scale-[1.01] cursor-pointer"
                      >
                        {authLoading ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            {authView === "login" && (esperaIngreso > 0 ? <><Lock className="w-4 h-4" />Espera {formatoEspera(esperaIngreso)}</> : "Ingresar")}
                            {authView === "register" && "Registrarse"}
                            {authView === "forgot" && "Enviar Instrucciones"}
                            {authView === "verificar" && "Ya verifiqué mi correo"}
                            {authView === "completar" && "Crear mi cuenta"}
                          </>
                        )}
                      </button>

                      <div className="pt-4 border-t border-stone-100 flex flex-col items-center gap-2 text-xs">
                        {/* Al final del orden de tabulación: de correo se pasa directo a contraseña. */}
                        {authView === "login" && (
                          <button
                            type="button"
                            onClick={() => { setAuthView("forgot"); setAuthError(""); }}
                            className="font-bold text-brand-650 hover:text-brand-700 hover:underline transition-colors cursor-pointer"
                          >
                            ¿Olvidaste tu contraseña?
                          </button>
                        )}
                        {authView === "login" && (
                          <p className="text-stone-500">
                            ¿No tienes cuenta?{" "}
                            <button
                              type="button"
                              onClick={() => {
                                setAuthView("register");
                                setAuthError("");
                              }}
                              className="text-brand-650 hover:underline font-bold cursor-pointer"
                            >
                              Regístrate
                            </button>
                          </p>
                        )}
                        {authView === "register" && (
                          <p className="text-stone-500">
                            ¿Ya tienes cuenta?{" "}
                            <button
                              type="button"
                              onClick={() => {
                                setAuthView("login");
                                setAuthError("");
                              }}
                              className="text-brand-650 hover:underline font-bold cursor-pointer"
                            >
                              Inicia Sesión
                            </button>
                          </p>
                        )}
                        {authView === "forgot" && (
                          <button
                            type="button"
                            onClick={() => {
                              setAuthView("login");
                              setAuthError("");
                            }}
                            className="text-brand-650 hover:underline font-bold cursor-pointer"
                          >
                            Volver al Login
                          </button>
                        )}
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
