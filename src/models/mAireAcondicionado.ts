import type {
  iDatosEquipo,
  TipoEquipo,
  TipoServicio,
} from '../interfaces/iEquipo.js';
import { mEquipo } from './mEquipo.js';

export class mAireAcondicionado extends mEquipo {
  protected static readonly TARIFAS: Readonly<Record<TipoServicio, number>> = {
    revision: 10,
    lavado: 20,
    gas: 30,
    reparacion: 45,
    instalacion: 50,
  };

  protected static readonly DETALLES: Readonly<Record<TipoServicio, string>> = {
    revision: 'Diagnóstico eléctrico, presiones y rendimiento térmico del equipo split/ventana.',
    lavado: 'Limpieza profunda de evaporador, condensador, turbina y bandeja de desagüe.',
    gas: 'Prueba de fugas, vacío de tubería y recarga de refrigerante según capacidad BTU.',
    reparacion: 'Corrección de fallas en tarjeta electrónica, capacitor, motor o compresor.',
    instalacion: 'Montaje completo de unidad interior/exterior, vacío y prueba de arranque.',
  };

  constructor({ numero, servicio }: iDatosEquipo) {
    super({ numero, servicio });
  }

  public get tipo(): TipoEquipo {
    return 'aire';
  }

  public nombreTipo(): string {
    return 'Aire Acondicionado';
  }

  public calcularPrecio(): number {
    return mAireAcondicionado.TARIFAS[this._servicio];
  }

  public detalleTecnico(): string {
    return mAireAcondicionado.DETALLES[this._servicio];
  }

  public formatoWhatsApp(): string {
    return `- Equipo #${this._numero} [Climatización] ${this.nombreTipo()} — ${this.nombreServicio()}: $${this.calcularPrecio()}`;
  }
}