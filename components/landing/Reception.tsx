"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin, Phone, Mail, Navigation } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import TituloSeccion from "./movimiento/TituloSeccion";
import ImagenParallax from "./movimiento/ImagenParallax";
import { RevelarGrupo, RevelarItem } from "./movimiento/Revelar";
import { estadoAtencion } from "@/lib/landing/horario";

/**
 * Píldora "Abierto ahora / Cerrado" con un punto que late cuando la recepción
 * atiende. Se calcula sólo en el navegador (tras montar) para no desalinear la
 * hidratación y se refresca cada minuto.
 */
function EstadoAtencion() {
  const [estado, setEstado] = useState<ReturnType<typeof estadoAtencion> | null>(null);
  useEffect(() => {
    const actualizar = () => setEstado(estadoAtencion(new Date()));
    actualizar();
    const intervalo = window.setInterval(actualizar, 60_000);
    return () => window.clearInterval(intervalo);
  }, []);
  return (
    <AnimatePresence>
      {estado && (
        <motion.p
          initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-bold ${estado.abierto ? "bg-emerald-500/10 text-emerald-700" : "bg-stone-500/10 text-stone-600"}`}
        >
          <span className={`relative h-2 w-2 rounded-full ${estado.abierto ? "pulso-vivo bg-emerald-500 text-emerald-500" : "bg-stone-400"}`} />
          {estado.texto}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/**
 * Sección de atención presencial (`#recepcion`) con horarios, dirección en Calama y canales de contacto.
 * Muestra si la recepción está abierta en este momento (hora de Chile).
 */
export default function Reception() {
  const reducir = useReducedMotion();
  const contactDetails = [
    {
      id: "schedule",
      title: "Horario de Atención",
      icon: Clock,
      content: (
        <div className="space-y-1 text-stone-750">
          <EstadoAtencion />
          <p className="text-sm font-semibold flex justify-between">
            <span>Lunes a Viernes:</span>
            <span className="text-brand-650 font-bold">11:30 - 20:00</span>
          </p>
          <p className="text-sm font-semibold flex justify-between">
            <span>Sábados:</span>
            <span className="text-brand-650 font-bold">10:00 - 14:00</span>
          </p>
          <p className="text-xs text-stone-500 italic pt-1">
            *Domingos y festivos: Cerrado.
          </p>
        </div>
      ),
    },
    {
      id: "location",
      title: "Nuestra Ubicación",
      icon: MapPin,
      content: (
        <div className="space-y-2 text-stone-750">
          <p className="text-sm font-semibold">Avenida Balmaceda N°1276 - 1364</p>
          <p className="text-xs text-stone-550">Calama, Región de Antofagasta</p>
          <a
            href="https://maps.google.com/?q=Avenida+Balmaceda+1276,+Calama"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-brand-650 hover:text-brand-700 font-bold transition-colors mt-1"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Ver en Google Maps</span>
          </a>
        </div>
      ),
    },
    {
      id: "channels",
      title: "Canales de Contacto",
      icon: Phone,
      content: (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-stone-100 rounded-lg text-stone-700 shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] text-stone-500 font-medium uppercase tracking-wider">Teléfono / WhatsApp</p>
              <a
                href="tel:+56959594156"
                className="text-sm font-bold text-stone-850 hover:text-brand-600 transition-colors"
              >
                +56 9 5959 4156
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-1 border-t border-stone-100">
            <div className="p-1.5 bg-stone-100 rounded-lg text-stone-700 shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] text-stone-500 font-medium uppercase tracking-wider">Correo Electrónico</p>
              <a
                href="mailto:ventas@lavanderiaelcobrespa.com"
                className="text-sm font-bold text-stone-850 hover:text-brand-600 transition-colors break-all"
              >
                ventas@lavanderiaelcobrespa.com
              </a>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section id="recepcion" className="relative overflow-hidden bg-gradient-light py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="space-y-10 lg:col-span-7">
            <TituloSeccion
              alineacion="izquierda"
              antetitulo="Atención Presencial"
              titulo="Punto de Recepción"
              resaltado="en Calama"
              descripcion="Visítanos en nuestra sucursal central para entregar tus prendas personalmente. Contamos con una recepción rápida pensada en tu comodidad."
            />

            <RevelarGrupo className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {contactDetails.map((detail, index) => {
                const IconComponent = detail.icon;
                return (
                  <RevelarItem key={detail.id} indice={index} paso={0.12} efecto="izquierda">
                    <div className="lift glass-card group flex items-start gap-5 rounded-2xl bg-white/55 p-6 shadow-premium backdrop-blur-lg">
                      <div className="shrink-0 rounded-xl bg-brand-50 p-3 text-brand-600 transition-[transform,background-color,color] duration-300 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div className="flex-1 space-y-3">
                        <h3 className="text-base font-extrabold text-stone-900">
                          {detail.title}
                        </h3>
                        <div>{detail.content}</div>
                      </div>
                    </div>
                  </RevelarItem>
                );
              })}
            </RevelarGrupo>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div aria-hidden className="absolute -inset-3 -z-10 animate-[halo-respirar_8s_ease-in-out_infinite] rounded-3xl bg-gradient-to-br from-brand-300 to-copper-600 opacity-20 blur-xl" />

              <ImagenParallax
                src="/images/reception.webp"
                alt="Recepción de Lavandería El Cobre"
                sizes="(max-width: 768px) 100vw, 50vw"
                direccion="abajo"
                className="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[3/4]"
                marcoClassName="rounded-2xl border-4 border-white shadow-2xl"
              />

              <motion.a
                href="https://maps.google.com/?q=Avenida+Balmaceda+1276,+Calama"
                target="_blank"
                rel="noopener noreferrer"
                initial={reducir ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 20, rotate: 6 }}
                whileInView={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", bounce: 0.4, duration: 0.9, delay: 0.9 }}
                className="press group absolute -right-4 -top-4 max-w-[210px] rounded-xl border border-brand-500 bg-brand-600 px-5 py-3 text-white shadow-lg"
              >
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-100">
                  <MapPin className="h-3 w-3 transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-translate-y-0.5 group-hover:scale-125" />
                  ¿Dónde estamos?
                </p>
                <p className="mt-0.5 text-xs font-bold leading-snug">Av. Balmaceda 1276 - 1364, Calama</p>
              </motion.a>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
