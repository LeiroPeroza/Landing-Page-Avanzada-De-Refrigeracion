import type {
  iDatosEquipo,
  TipoEquipo,
  TipoServicio,
} from '../interfaces/iEquipo.js';
import { mEquipo } from './mEquipo.js';

export class mCuartoFrio extends mEquipo {
  protected static readonly TARIFAS: Readonly<Record<TipoServicio, number>> = {
    revision: 25,
    lavado: 60,
    gas: 80,
    reparacion: 110,
    instalacion: 150,
  };

  protected static readonly DETALLES: Readonly<Record<TipoServicio, string>> = {
    revision: 'Diagnóstico integral de tablero eléctrico, presostatos, válvula de expansión y cámara.',
    lavado: 'Mantenimiento industrial de difusores, condensador de alta capacidad y deshielo.',
    gas: 'Prueba de hermeticidad, vacío profundo y carga de refrigerante comercial/industrial.',
    reparacion: 'Intervención de contactores, tablero de control, compresor o válvula solenoide.',
    instalacion: 'Puesta en marcha de unidad condensadora, evaporador forzado y calibración térmica.',
  };

  constructor({ numero, servicio }: iDatosEquipo) {
    super({ numero, servicio });
  }

  public get tipo(): TipoEquipo {
    return 'cuarto';
  }

  public nombreTipo(): string {
    return 'Cuarto Frío';
  }

  public calcularPrecio(): number {
    return mCuartoFrio.TARIFAS[this._servicio];
  }

  public detalleTecnico(): string {
    return mCuartoFrio.DETALLES[this._servicio];
  }

  public formatoWhatsApp(): string {
    return `- Equipo #${this._numero} [Industrial] ${this.nombreTipo()} — ${this.nombreServicio()}: $${this.calcularPrecio()}`;
  }
}