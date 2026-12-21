// Requiere hooks de React y suscripción en tiempo real en el navegador.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { consultarSeguimiento, suscribirSeguimiento } from "./consultar";
import { validarConsulta, type ConsultaSeguimiento, type PedidoPublico } from "./publico";

/**
 * Gestiona el estado de la consulta pública de pedidos (por QR o número de comanda)
 * con control de concurrencia y actualización automática en tiempo real vía Data Connect.
 *
 * Usa un contador `secuencia` para descartar respuestas fuera de orden si el usuario
 * realiza una nueva búsqueda antes de que termine la anterior.
 */
export function useSeguimientoPublico() {
  const [pedido, setPedido] = useState<PedidoPublico | null>(null);
  const [error, setError] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [consultado, setConsultado] = useState(false);
  const [consulta, setConsulta] = useState<ConsultaSeguimiento | null>(null);
  const secuencia = useRef(0);
  const enCurso = useRef(false);

  const recargarManual = useCallback(async (objetivo: ConsultaSeguimiento) => {
    if (enCurso.current) return;
    const version = ++secuencia.current;
    enCurso.current = true;
    setError("");
    setBuscando(true);
    try {
      const resultado = await consultarSeguimiento(objetivo);
      if (version !== secuencia.current) return;
      setPedido(resultado);
      setConsultado(true);
    } catch {
      if (version !== secuencia.current) return;
      setError("No se pudo consultar el pedido. Revisa tu conexión y vuelve a intentar.");
    } finally {
      if (version === secuencia.current) {
        setBuscando(false);
        enCurso.current = false;
      }
    }
  }, []);

  const ejecutar = useCallback(async (entrada: ConsultaSeguimiento, actualizar = false) => {
    if (actualizar && enCurso.current) return;
    let validada: ConsultaSeguimiento;
    try { validada = validarConsulta(entrada); }
    catch (err) {
      ++secuencia.current;
      enCurso.current = false;
      setError(err instanceof Error ? err.message : "Código inválido.");
      setConsulta(null); setPedido(null); setConsultado(false); setBuscando(false);
      return;
    }
    if (actualizar) {
      setConsulta(validada);
      await recargarManual(validada);
      return;
    }
    ++secuencia.current;
    enCurso.current = false;
    setError("");
    setPedido(null);
    setConsultado(false);
    setBuscando(true);
    // Nueva referencia para reactivar la suscripción incluso si el usuario repite la misma consulta.
    setConsulta({ ...validada });
  }, [recargarManual]);

  useEffect(() => {
    if (!consulta) return;
    const solicitudes = secuencia;
    const version = ++solicitudes.current;
    const cancelar = suscribirSeguimiento(
      consulta,
      (resultado) => {
        if (version !== solicitudes.current) return;
        setPedido(resultado);
        setConsultado(true);
        setError("");
        setBuscando(false);
      },
      () => {
        if (version !== solicitudes.current) return;
        setError("No se pudo consultar el pedido. Revisa tu conexión y vuelve a intentar.");
        setBuscando(false);
      },
    );
    return () => {
      solicitudes.current++;
      enCurso.current = false;
      cancelar();
    };
  }, [consulta]);

  return {
    pedido,
    error,
    buscando,
    consultado,
    consulta,
    ejecutar,
    actualizar: () => consulta ? recargarManual(consulta) : undefined,
  };
}
