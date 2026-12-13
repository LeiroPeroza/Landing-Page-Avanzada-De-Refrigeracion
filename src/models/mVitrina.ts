import type {
  iDatosEquipo,
  TipoEquipo,
  TipoServicio,
} from '../interfaces/iEquipo.js';
import { mEquipo } from './mEquipo.js';

export class mVitrina extends mEquipo {
  protected static readonly TARIFAS: Readonly<Record<TipoServicio, number>> = {
    revision: 15,
    lavado: 35,
    gas: 45,
    reparacion: 65,
    instalacion: 70,
  };

  protected static readonly DETALLES: Readonly<Record<TipoServicio, string>> = {
    revision: 'Inspección comercial de unidad condensadora, controlador digital y cortina de frío.',
    lavado: 'Mantenimiento de serpentín condensador, ventiladores y desinfección de drenaje comercial.',
    gas: 'Presurización con nitrógeno, corrección de fuga y recarga calibrada para trabajo continuo.',
    reparacion: 'Reparación de controlador de temperatura, motor ventilador o sistema de compresión.',
    instalacion: 'Ubicación, calibración de rangos de conservación y prueba de carga térmica.',
  };

  constructor({ numero, servicio }: iDatosEquipo) {
    super({ numero, servicio });
  }

  public get tipo(): TipoEquipo {
    return 'vitrina';
  }

  public nombreTipo(): string {
    return 'Vitrina Refrigerada';
  }

  public calcularPrecio(): number {
    return mVitrina.TARIFAS[this._servicio];
  }

  public detalleTecnico(): string {
    return mVitrina.DETALLES[this._servicio];
  }

  public formatoWhatsApp(): string {
    return `- Equipo #${this._numero} [Comercial] ${this.nombreTipo()} — ${this.nombreServicio()}: $${this.calcularPrecio()}`;
  }
}