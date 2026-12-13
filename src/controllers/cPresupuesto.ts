import type {
  iDatosEquipo,
  iSolicitudEquipo,
  TipoEquipo,
} from '../interfaces/iEquipo.js';
import type {
  iPresupuesto,
  iVistaPresupuesto,
} from '../interfaces/iPresupuesto.js';
import { mAireAcondicionado } from '../models/mAireAcondicionado.js';
import { mCuartoFrio } from '../models/mCuartoFrio.js';
import type { mEquipo } from '../models/mEquipo.js';
import { mNevera } from '../models/mNevera.js';
import { mVitrina } from '../models/mVitrina.js';

export interface iDependenciasControlador {
  modelo: iPresupuesto<mEquipo>;
  vista: iVistaPresupuesto;
}

type ConstructorEquipo = new (datos: iDatosEquipo) => mEquipo;

const FABRICA_EQUIPOS: Readonly<Record<TipoEquipo, ConstructorEquipo>> = {
  aire: mAireAcondicionado,
  nevera: mNevera,
  vitrina: mVitrina,
  cuarto: mCuartoFrio,
};

export class cPresupuesto {
  protected static readonly MIN_EQUIPOS: number = 1;
  protected static readonly MAX_EQUIPOS: number = 10;

  protected _modelo: iPresupuesto<mEquipo>;
  protected _vista: iVistaPresupuesto;
  protected _cantidadRenderizada: number = 0;

  constructor({ modelo, vista }: iDependenciasControlador) {
    this._modelo = modelo;
    this._vista = vista;
  }

  public iniciar(): void {
    this._vista.alSolicitarFormularios(() => {
      this.manejarSolicitudFormularios();
    });

    this._vista.alGenerarPresupuesto(() => {
      this.manejarGenerarPresupuesto();
    });
  }

  protected validarCantidad(raw: string): number | null {
    const limpio = raw.trim();
    if (!limpio) {
      return null;
    }

    const numero = Number(limpio);
    if (
      !Number.isInteger(numero) ||
      numero < cPresupuesto.MIN_EQUIPOS ||
      numero > cPresupuesto.MAX_EQUIPOS
    ) {
      return null;
    }

    return numero;
  }

  protected crearEquipo(solicitud: iSolicitudEquipo): mEquipo {
    const ClaseEquipo = FABRICA_EQUIPOS[solicitud.tipo];
    if (!ClaseEquipo) {
      throw new Error(`Tipo de equipo no soportado: ${solicitud.tipo}`);
    }

    return new ClaseEquipo({
      numero: solicitud.numero,
      servicio: solicitud.servicio,
    });
  }

  protected manejarSolicitudFormularios(): void {
    const raw = this._vista.obtenerCantidadIngresada();
    const cantidad = this.validarCantidad(raw);

    if (cantidad === null) {
      this._vista.mostrarError(
        `Por favor, ingresa un número entero entre ${cPresupuesto.MIN_EQUIPOS} y ${cPresupuesto.MAX_EQUIPOS} equipos.`,
      );
      this._vista.enfocarCantidad();
      return;
    }

    this._vista.limpiarError();
    this._vista.ocultarReporte();
    this._modelo.limpiarEquipos();
    this._cantidadRenderizada = cantidad;
    this._vista.renderizarFormularios(cantidad);
  }

  protected manejarGenerarPresupuesto(): void {
    const solicitudes = this._vista.capturarEquipos();

    if (solicitudes.length === 0) {
      this._vista.mostrarError(
        'Primero indica la cantidad de equipos y presiona «Estimar».',
      );
      this._vista.enfocarCantidad();
      return;
    }

    const rawActual = this._vista.obtenerCantidadIngresada();
    const cantidadActual = this.validarCantidad(rawActual);

    if (cantidadActual === null) {
      this._vista.mostrarError(
        `La cantidad actual no es válida (debe estar entre ${cPresupuesto.MIN_EQUIPOS} y ${cPresupuesto.MAX_EQUIPOS}). Corrígela y presiona «Estimar».`,
      );
      this._vista.enfocarCantidad();
      return;
    }

    if (
      cantidadActual !== this._cantidadRenderizada ||
      cantidadActual !== solicitudes.length
    ) {
      this._vista.mostrarError(
        `Cambiaste la cantidad a ${cantidadActual} equipo(s), pero hay ${solicitudes.length} en pantalla. Presiona «Estimar» para actualizar los formularios.`,
      );
      this._vista.enfocarCantidad();
      return;
    }

    try {
      this._vista.limpiarError();
      this._modelo.limpiarEquipos();

      for (const solicitud of solicitudes) {
        this._modelo.agregarEquipo(this.crearEquipo(solicitud));
      }

      const resumen = this._modelo.generarResumen();
      this._vista.mostrarReporte(resumen);
    } catch (error) {
      console.error('Error al generar el presupuesto:', error);
      this._vista.mostrarError(
        'Ocurrió un error al calcular el presupuesto. Verifica tus selecciones e inténtalo de nuevo.',
      );
    }
  }
}