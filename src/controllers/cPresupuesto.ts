import type {
  iDatosEquipo,
  iSolicitudEquipo,
  TipoEquipo,
} from '../interfaces/iEquipo.js';
import type {
  iPresupuesto,
  iResumenPresupuesto,
  iVistaPresupuesto,
} from '../interfaces/iPresupuesto.js';
import type {
  iProveedorTasaCambio,
  iTasaCambio,
} from '../interfaces/iTasaCambio.js';
import { mAireAcondicionado } from '../models/mAireAcondicionado.js';
import { mCuartoFrio } from '../models/mCuartoFrio.js';
import type { mEquipo } from '../models/mEquipo.js';
import { mNevera } from '../models/mNevera.js';
import { mVitrina } from '../models/mVitrina.js';

export interface iDependenciasControlador {
  modelo: iPresupuesto<mEquipo>;
  vista: iVistaPresupuesto;
  proveedorTasa: iProveedorTasaCambio;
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
  protected _proveedorTasa: iProveedorTasaCambio;
  protected _cantidadRenderizada: number = 0;
  protected _ultimoResumen: iResumenPresupuesto | null = null;

  constructor({ modelo, vista, proveedorTasa }: iDependenciasControlador) {
    this._modelo = modelo;
    this._vista = vista;
    this._proveedorTasa = proveedorTasa;
  }

  public iniciar(): void {
    this._vista.alSolicitarFormularios(() => {
      this.manejarSolicitudFormularios();
    });

    this._vista.alCambiarSeleccionEquipo((solicitud) => {
      this.manejarCambioEquipo(solicitud);
    });

    this._vista.alGenerarPresupuesto(() => {
      void this.manejarGenerarPresupuesto();
    });

    this._vista.alCopiarPresupuesto(() => {
      void this.manejarCopiarPresupuesto();
    });

    this._vista.alImprimirPresupuesto(() => {
      this.manejarImprimirPresupuesto();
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

  protected actualizarPreciosIniciales(): void {
    const solicitudes = this._vista.capturarEquipos();
    for (const solicitud of solicitudes) {
      const equipo = this.crearEquipo(solicitud);
      this._vista.actualizarPrecioTarjeta(
        solicitud.numero,
        equipo.calcularPrecio(),
      );
    }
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
    this._ultimoResumen = null;
    this._cantidadRenderizada = cantidad;

    this._vista.renderizarFormularios(cantidad);
    this.actualizarPreciosIniciales();
  }

  protected manejarCambioEquipo(solicitud: iSolicitudEquipo): void {
    try {
      const equipo = this.crearEquipo(solicitud);
      this._vista.actualizarPrecioTarjeta(
        solicitud.numero,
        equipo.calcularPrecio(),
      );
    } catch (error) {
      console.error('Error al actualizar precio de tarjeta:', error);
    }
  }

  protected async manejarGenerarPresupuesto(): Promise<void> {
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

    let tasaCambio: iTasaCambio | null = null;
    let avisoTasa: string | null = null;

    try {
      this._vista.limpiarError();
      this._modelo.limpiarEquipos();

      for (const solicitud of solicitudes) {
        this._modelo.agregarEquipo(this.crearEquipo(solicitud));
      }

      if (this._vista.quiereConversionBs()) {
        this._vista.mostrarCargandoReporte(true);
        try {
          tasaCambio = await this._proveedorTasa.obtenerTasaOficial();
        } catch (errorTasa) {
          console.warn('No se pudo obtener la tasa BCV:', errorTasa);
          avisoTasa =
            'Tasa BCV no disponible en este momento; presupuesto mostrado en USD.';
        } finally {
          this._vista.mostrarCargandoReporte(false);
        }
      }

      const resumen = this._modelo.generarResumen(tasaCambio);
      this._ultimoResumen = resumen;
      this._vista.mostrarReporte(resumen, avisoTasa);
    } catch (error) {
      console.error('Error al generar el presupuesto:', error);
      this._vista.mostrarCargandoReporte(false);
      this._vista.mostrarError(
        'Ocurrió un error al calcular el presupuesto. Verifica tus selecciones e inténtalo de nuevo.',
      );
    }
  }

  protected async manejarCopiarPresupuesto(): Promise<void> {
    if (!this._ultimoResumen) {
      return;
    }

    const texto = this._ultimoResumen.mensajeWhatsApp;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(texto);
      } else {
        this.copiarConFallback(texto);
      }
      this._vista.mostrarFeedbackCopiado(true);
    } catch (error) {
      console.error('No se pudo copiar el presupuesto:', error);
      this._vista.mostrarFeedbackCopiado(false);
    }
  }

  protected copiarConFallback(texto: string): void {
    const area = document.createElement('textarea');
    area.value = texto;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
  }

  protected manejarImprimirPresupuesto(): void {
    if (!this._ultimoResumen) {
      return;
    }
    window.print();
  }
}