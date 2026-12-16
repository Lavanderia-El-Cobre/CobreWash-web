"use client";

import { useRef, useState } from "react";
import { Send, Clock, ShieldCheck, Building2 } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import TituloSeccion from "./movimiento/TituloSeccion";
import Foco from "./movimiento/Foco";
import ExitoEnvio from "./movimiento/ExitoEnvio";
import { Revelar, RevelarGrupo, RevelarItem } from "./movimiento/Revelar";
import GlassSelect from "@/components/ui/GlassSelect";
import TelefonoInput from "@/components/ui/TelefonoInput";
import { validarTelefono } from "@/lib/telefonos";
import AutorizacionDatos, { useAvisoPublicado } from "@/components/privacidad/AutorizacionDatos";
import { VERSION_PRIVACIDAD } from "@/lib/privacidad/modelo";

/**
 * Sección y formulario público de solicitud de cotización (`#contacto`).
 * Valida teléfono y consentimiento de privacidad vigente antes de enviar a `/api/contacto`.
 */
export default function ContactForm() {
  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    servicio: "",
    mensaje: "",
  });
  // Clave de idempotencia reutilizada en reintentos de red para evitar solicitudes duplicadas.
  const solicitudId = useRef<string | null>(null);
  // Bloqueo síncrono contra envíos simultáneos antes de que React aplique `isSubmitting`.
  const enviando = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [autorizaDatos, setAutorizaDatos] = useState(false);
  const avisoPublicado = useAvisoPublicado();
  const reducir = useReducedMotion();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando.current) return;
    if (!autorizaDatos || !avisoPublicado) { setError("Lee el aviso vigente y autoriza el tratamiento de esta cotización."); return; }
    if (!formData.nombre || !formData.correo || !formData.servicio || !formData.mensaje) {
      setError("Por favor, completa todos los campos del formulario.");
      return;
    }
    const errorTelefono = validarTelefono(formData.telefono);
    if (errorTelefono) { setError(errorTelefono); return; }

    enviando.current = true;
    setIsSubmitting(true);
    setError("");

    solicitudId.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/contacto", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, id: solicitudId.current, autorizaDatos, versionPrivacidad: VERSION_PRIVACIDAD }),
      });
      const result = await response.json();
      if (!response.ok) {
        // Un 409 indica conflicto de ID existente: se descarta para generar uno nuevo al reintentar.
        if (response.status === 409) solicitudId.current = null;
        throw new Error(result.error || "No se pudo guardar la solicitud.");
      }
      setSubmitted(true);
      setAutorizaDatos(false);
      solicitudId.current = null;
      setFormData({ nombre: "", correo: "", telefono: "", servicio: "", mensaje: "" });
    } catch (error) { setError(error instanceof Error ? error.message : "No se pudo enviar la solicitud. Revisa tu conexión y reintenta."); }
    finally { enviando.current = false; setIsSubmitting(false); }
  };

  const serviceOptions = [
    { value: "industrial", label: "Lavandería Industrial y Corporativa" },
    { value: "domestica", label: "Lavandería Doméstica y Particular" },
    { value: "retiro-entrega", label: "Servicio de Retiro y Entrega" },
    { value: "otro", label: "Otro / Consulta General" },
  ];

  return (
    <section id="contacto" className="py-20 bg-stone-50/50 relative overflow-hidden">
      <div className="absolute top-10 right-0 w-80 h-80 rounded-full bg-brand-50 blur-3xl opacity-50" />
      <div className="absolute bottom-10 left-0 w-80 h-80 rounded-full bg-copper-50 blur-3xl opacity-50" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <TituloSeccion
          className="mb-16"
          antetitulo="Contacto"
          titulo="Cotiza tu Servicio"
          resaltado="Hoy Mismo"
          descripcion="Completa el formulario y nos pondremos en contacto contigo a la brevedad para entregarte una propuesta a tu medida."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          <div className="lg:col-span-5 space-y-8">
            <Revelar efecto="izquierda" className="space-y-4">
              <h4 className="text-2xl font-extrabold text-stone-900">¿Listo para comenzar o tienes alguna duda?</h4>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                Responderemos tu solicitud a la brevedad. Brindamos servicios rápidos y profesionales adaptados a las exigencias operativas de tu empresa o la comodidad de tu hogar.
              </p>
            </Revelar>

            <RevelarGrupo className="space-y-4 pt-4">
              <RevelarItem indice={0} efecto="izquierda" paso={0.12}>
              <div className="lift group flex items-start gap-4 p-5 glass-card bg-white/55 backdrop-blur-lg rounded-2xl shadow-premium">
                <div className="p-3 bg-brand-50 text-brand-600 rounded-xl shrink-0 transition-[transform,background-color,color] duration-300 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-sm font-bold text-stone-900">Respuesta Rápida</h5>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    Respondemos en menos de 2 días hábiles para cotizaciones corporativas y solicitudes del hogar.
                  </p>
                </div>
              </div>
              </RevelarItem>

              <RevelarItem indice={1} efecto="izquierda" paso={0.12}>
              <div className="lift group flex items-start gap-4 p-5 glass-card bg-white/55 backdrop-blur-lg rounded-2xl shadow-premium">
                <div className="p-3 bg-brand-50 text-brand-600 rounded-xl shrink-0 transition-[transform,background-color,color] duration-300 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-sm font-bold text-stone-900">Convenios y Contratos Hoteleros</h5>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    Especialistas en lavado industrial y corporativo, con experiencia en convenios para hoteles, restaurantes y empresas mineras.
                  </p>
                </div>
              </div>
              </RevelarItem>

              <RevelarItem indice={2} efecto="izquierda" paso={0.12}>
              <div className="lift group flex items-start gap-4 p-5 glass-card bg-white/55 backdrop-blur-lg rounded-2xl shadow-premium">
                <div className="p-3 bg-brand-50 text-brand-600 rounded-xl shrink-0 transition-[transform,background-color,color] duration-300 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-sm font-bold text-stone-900">Canales Directos de Comunicación</h5>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    Llámanos o escríbenos directamente a <a href="tel:+56959594156" className="text-brand-700 font-bold hover:underline">+56 9 5959 4156</a> o al correo <a href="mailto:ventas@lavanderiaelcobrespa.com" className="text-brand-700 font-bold hover:underline break-all">ventas@lavanderiaelcobrespa.com</a>.
                  </p>
                </div>
              </div>
              </RevelarItem>
            </RevelarGrupo>
          </div>

          <Revelar efecto="escala" retraso={0.15} className="lg:col-span-7">
            <Foco className="glass-card bg-white/55 backdrop-blur-lg rounded-3xl p-6 sm:p-10 shadow-premium">
              
              <AnimatePresence mode="wait">
                {!submitted ? (
                  <motion.form
                    key="contact-form"
                    initial={{ opacity: 0, filter: "blur(6px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.98, filter: "blur(6px)" }}
                    transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                    onSubmit={handleSubmit}
                    className="space-y-6"
                  >
                    <AnimatePresence initial={false}>
                    {error && (
                      <motion.div
                        key="error"
                        role="alert"
                        initial={reducir ? { opacity: 0 } : { opacity: 0, height: 0, x: 0 }}
                        animate={reducir ? { opacity: 1 } : { opacity: 1, height: "auto", x: [0, -6, 5, -3, 0] }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                        style={{ overflow: "hidden" }}
                        className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-3 text-sm font-medium"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                    </AnimatePresence>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label htmlFor="nombre" className="text-xs font-bold uppercase tracking-wider text-stone-600 block">
                          Nombre Completo
                        </label>
                        <input
                          type="text"
                          id="nombre"
                          name="nombre"
                          value={formData.nombre}
                          onChange={handleChange}
                          placeholder="Juan Pérez"
                          className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-850 font-medium placeholder-stone-400 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10 transition-[border-color,background-color,box-shadow] duration-200 text-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="telefono" className="text-xs font-bold uppercase tracking-wider text-stone-600 block">
                          Teléfono de Contacto (opcional)
                        </label>
                        <TelefonoInput
                          id="telefono"
                          variante="claro"
                          value={formData.telefono}
                          onChange={(telefono) => { setFormData((actual) => ({ ...actual, telefono })); if (error) setError(""); }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label htmlFor="correo" className="text-xs font-bold uppercase tracking-wider text-stone-600 block">
                          Correo Electrónico
                        </label>
                        <input
                          type="email"
                          id="correo"
                          name="correo"
                          value={formData.correo}
                          onChange={handleChange}
                          placeholder="juan.perez@email.com"
                          className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-850 font-medium placeholder-stone-400 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10 transition-[border-color,background-color,box-shadow] duration-200 text-sm"
                        />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="servicio" className="text-xs font-bold uppercase tracking-wider text-stone-600 block">
                          Tipo de Servicio
                        </label>
                        <GlassSelect
                          value={formData.servicio}
                          onChange={(v) => setFormData({ ...formData, servicio: v })}
                          ariaLabel="Tipo de servicio"
                          placeholder="Selecciona una opción"
                          options={serviceOptions}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="mensaje" className="text-xs font-bold uppercase tracking-wider text-stone-600 block">
                        Mensaje o Detalles del Requerimiento
                      </label>
                      <textarea
                        id="mensaje"
                        name="mensaje"
                        rows={6}
                        value={formData.mensaje}
                        onChange={handleChange}
                        placeholder="Escribe aquí los detalles, volumen de prendas, o consultas sobre nuestros convenios corporativos..."
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-850 font-medium placeholder-stone-400 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10 transition-[border-color,background-color,box-shadow] duration-200 text-sm resize-none"
                      />
                    </div>

                    <AutorizacionDatos finalidad="cotizacion" aceptada={autorizaDatos} onChange={setAutorizaDatos} publicada={avisoPublicado} />
                    <button
                      type="submit"
                      disabled={isSubmitting || !avisoPublicado || !autorizaDatos}
                      className="press group relative w-full overflow-hidden flex items-center justify-center gap-2 bg-gradient-brand text-white py-4 rounded-xl font-bold text-base shadow-premium transition-[box-shadow,opacity] duration-300 hover:shadow-[0_18px_40px_-12px_rgba(219,84,26,0.55)] disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <span aria-hidden className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/25 blur-md transition-transform duration-700 ease-[var(--ease-out)] group-enabled:group-hover:translate-x-[420%]" />
                          <Send className="w-4 h-4 transition-transform duration-300 ease-[var(--ease-spring)] group-enabled:group-hover:-translate-y-0.5 group-enabled:group-hover:translate-x-1 group-enabled:group-hover:-rotate-12" />
                          <span>Enviar Mensaje</span>
                        </>
                      )}
                    </button>
                  </motion.form>
                ) : (
                  <motion.div
                    key="success-message"
                    role="status"
                    initial={{ opacity: 0, scale: 0.96, filter: "blur(6px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                    className="text-center py-12 space-y-6 flex flex-col items-center"
                  >
                    <ExitoEnvio />
                    <motion.div
                      className="space-y-2"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <h4 className="text-2xl font-extrabold text-stone-900">¡Mensaje Enviado con Éxito!</h4>
                      <p className="text-stone-600 text-sm sm:text-base max-w-md mx-auto">
                        Gracias por ponerte en contacto. Hemos recibido tu solicitud de cotización y un ejecutivo se comunicará contigo a la brevedad.
                      </p>
                    </motion.div>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="press bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
                    >
                      Enviar otro mensaje
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

            </Foco>
          </Revelar>

        </div>
      </div>
    </section>
  );
}
