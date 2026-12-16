"use client";

import Image from "next/image";
import { ArrowRight, Building2, Shirt, Truck, Check } from "lucide-react";
import { motion } from "framer-motion";
import TituloSeccion from "./movimiento/TituloSeccion";
import TarjetaInclinada from "./movimiento/TarjetaInclinada";
import { RevelarGrupo, RevelarItem } from "./movimiento/Revelar";

/**
 * Catálogo de líneas de servicio (`#servicios`) de la landing: industrial, doméstico y logística.
 * Las tarjetas entran en ola con desenfoque, se inclinan en 3D siguiendo al cursor
 * y la foto recibe un barrido de cobre al pasar por encima.
 */
export default function Services() {
  const services = [
    {
      id: "industrial",
      title: "Lavandería Industrial y Corporativa",
      description: "Lavado y sanitización a gran escala para minería, hotelería, gastronomía e industrias. Especialistas en ropa térmica, overoles, uniformes y mantelería de alta resistencia.",
      image: "/images/services/lavanderia-services-1.webp",
      icon: Building2,
      features: [
        "Capacidad de alto volumen diario",
        "Sanitización bajo normas de higiene",
        "Control de calidad en prendas técnicas",
      ],
      badge: "Corporativo",
    },
    {
      id: "domestica",
      title: "Lavandería Doméstica y Particular",
      description: "Cuidado premium para tu ropa de uso diario, prendas delicadas, plumones, sábanas y cortinas. Recuperamos la frescura y suavidad natural de tus textiles.",
      image: "/images/services/lavanderia-services-2.webp",
      icon: Shirt,
      features: [
        "Lavado con detergentes hipoalergénicos",
        "Cuidado especial de lana y seda",
        "Planchado a vapor profesional",
      ],
      badge: "Particular",
    },
    {
      id: "retiro-entrega",
      title: "Servicio de Retiro y Entrega",
      description: "Hacemos tu vida más cómoda y eficiente. Retiramos tus prendas directamente en tu domicilio, oficina o faena en Calama y las regresamos impecables.",
      image: "/images/services/lavanderia-services-3.webp",
      icon: Truck,
      features: [
        "Coordinación flexible de horarios",
        "Transporte seguro y protegido",
        "Cobertura total en radio urbano de Calama",
      ],
      badge: "Logística",
    },
  ];

  return (
    <section id="servicios" className="relative overflow-hidden bg-stone-50/50 py-20 sm:py-24">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-24 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-100/50 via-amber-50/40 to-copper-100/40 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TituloSeccion
          className="mb-16"
          antetitulo="Nuestra Especialidad"
          titulo="Servicios Diseñados para"
          resaltado="Cada Necesidad"
          descripcion="Ofrecemos soluciones textiles eficientes y confiables, tanto para particulares como para empresas e instituciones."
        />

        <RevelarGrupo className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <RevelarItem key={service.id} indice={index} paso={0.14} efecto="desenfoque" className="h-full">
                <TarjetaInclinada className="group h-full rounded-2xl">
                  <article className="glass-card flex h-full flex-col overflow-hidden rounded-2xl bg-white/70 shadow-premium transition-shadow duration-300 group-hover:shadow-[0_30px_60px_-20px_rgba(219,84,26,0.28)]">
                    <div className="relative h-60 w-full overflow-hidden">
                      <div className="absolute left-4 top-4 z-10">
                        <span className="rounded-full bg-brand-500 px-3 py-1.5 text-xs font-bold text-white shadow-md">
                          {service.badge}
                        </span>
                      </div>
                      <span aria-hidden className="absolute right-4 top-3 z-10 font-display text-5xl font-extrabold text-white/80 drop-shadow-sm">
                        0{index + 1}
                      </span>
                      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      {/* Barrido de cobre que cruza la foto al pasar el cursor. */}
                      <div aria-hidden className="absolute inset-0 z-10 -translate-x-full bg-gradient-to-r from-transparent via-brand-300/30 to-transparent transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-full" />
                      <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.07]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                      <div>
                        <div className="mb-4 flex items-center gap-4">
                          <div className="rounded-xl bg-brand-50 p-3 text-brand-650 transition-[transform,background-color,color] duration-300 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white">
                            <IconComponent className="h-6 w-6" />
                          </div>
                          <h3 className="text-xl font-bold leading-tight text-stone-900">
                            {service.title}
                          </h3>
                        </div>

                        <p className="mb-6 text-sm leading-relaxed text-stone-600 sm:text-base">
                          {service.description}
                        </p>

                        <ul className="mb-8 space-y-2.5">
                          {service.features.map((feature, fIndex) => (
                            <motion.li
                              key={fIndex}
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.5, delay: 0.45 + index * 0.12 + fIndex * 0.08, ease: [0.16, 1, 0.3, 1] }}
                              className="flex items-start gap-2.5 text-sm text-stone-750"
                            >
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                              <span>{feature}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>

                      <div className="border-t border-stone-100 pt-4">
                        <a
                          href="#contacto"
                          className="press group/enlace inline-flex items-center gap-2 text-sm font-bold text-brand-650 transition-colors hover:text-brand-700"
                        >
                          <span className="subrayado-animado">Cotizar este servicio</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-[var(--ease-out)] group-hover/enlace:translate-x-1.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                </TarjetaInclinada>
              </RevelarItem>
            );
          })}
        </RevelarGrupo>
      </div>
    </section>
  );
}
