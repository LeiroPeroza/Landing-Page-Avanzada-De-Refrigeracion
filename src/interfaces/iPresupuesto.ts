import type {
  iDetalleEquipo,
  iEquipo,
  iSolicitudEquipo,
} from './iEquipo.js';
import type { iTasaCambio } from './iTasaCambio.js';

export interface iConfigPresupuesto {
  numeroWhatsApp: string;
  minimoEquiposDescuento?: number;
  porcentajeDescuento?: number;
}

export interface iConversionBolivares {
  tasa: number;
  totalBolivares: number;
  fuente: string;
  fechaActualizacion: string;
}

export interface iResumenPresupuesto {
  cantidadEquipos: number;
  detalles: iDetalleEquipo[];
  subtotalUSD: number;
  porcentajeDescuento: number;
  montoDescuento: number;
  totalPagar: number;
  servicioMasCostoso: number;
  equipoMasCostoso: iDetalleEquipo | null;
  conversionBs: iConversionBolivares | null;
  mensajeWhatsApp: string;
  enlaceWhatsApp: string;
}

export interface iPresupuesto<TEquipo extends iEquipo = iEquipo> {
  numeroWhatsApp: string;
  minimoEquiposDescuento: number;
  porcentajeDescuento: number;
  agregarEquipo(equipo: TEquipo): void;
  limpiarEquipos(): void;
  obtenerEquipos(): readonly TEquipo[];
  cantidadEquipos(): number;
  subtotalUSD(): number;
  porcentajeDescuentoAplicado(): number;
  montoDescuento(): number;
  totalPagar(): number;
  servicioMasCostoso(): number;
  equipoMasCostoso(): TEquipo | null;
  generarMensajeWhatsApp(tasaCambio?: iTasaCambio | null): string;
  generarEnlaceWhatsApp(tasaCambio?: iTasaCambio | null): string;
  generarResumen(tasaCambio?: iTasaCambio | null): iResumenPresupuesto;
}

export interface iVistaPresupuesto {
  obtenerCantidadIngresada(): string;
  quiereConversionBs(): boolean;
  renderizarFormularios(cantidad: number): void;
  actualizarPrecioTarjeta(numero: number, precio: number): void;
  capturarEquipos(): iSolicitudEquipo[];
  mostrarReporte(resumen: iResumenPresupuesto, avisoTasa?: string | null): void;
  ocultarReporte(): void;
  mostrarCargandoReporte(cargando: boolean): void;
  mostrarError(mensaje: string): void;
  limpiarError(): void;
  mostrarFeedbackCopiado(exito: boolean): void;
  enfocarCantidad(): void;
  alSolicitarFormularios(manejador: () => void): void;
  alCambiarSeleccionEquipo(manejador: (solicitud: iSolicitudEquipo) => void): void;
  alGenerarPresupuesto(manejador: () => void): void;
  alCopiarPresupuesto(manejador: () => void): void;
  alImprimirPresupuesto(manejador: () => void): void;
}