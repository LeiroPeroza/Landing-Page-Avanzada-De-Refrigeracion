import type {
  iDatosEquipo,
  TipoEquipo,
  TipoServicio,
} from '../interfaces/iEquipo.js';
import { mEquipo } from './mEquipo.js';

export class mNevera extends mEquipo {
  protected static readonly TARIFAS: Readonly<Record<TipoServicio, number>> = {
    revision: 10,
    lavado: 25,
    gas: 35,
    reparacion: 50,
    instalacion: 35,
  };

  protected static readonly DETALLES: Readonly<Record<TipoServicio, string>> = {
    revision: 'Evaluación de compresor, termostato, sensores No-Frost y ciclo de descongelación.',
    lavado: 'Limpieza de condensador, drenaje interno y verificación de empaques de puerta.',
    gas: 'Detección de microfugas, barrido de sistema capilar y carga de refrigerante R134a/R600a.',
    reparacion: 'Sustitución o ajuste de relé, térmico, bimetal, resistencia o ventilador evaporador.',
    instalacion: 'Nivelación, conexión protegida, verificación de consumo y puesta en marcha.',
  };

  constructor({ numero, servicio }: iDatosEquipo) {
    super({ numero, servicio });
  }

  public get tipo(): TipoEquipo {
    return 'nevera';
  }

  public nombreTipo(): string {
    return 'Nevera / Refrigerador';
  }

  public calcularPrecio(): number {
    return mNevera.TARIFAS[this._servicio];
  }

  public detalleTecnico(): string {
    return mNevera.DETALLES[this._servicio];
  }

  public formatoWhatsApp(): string {
    return `- Equipo #${this._numero} [Doméstico] ${this.nombreTipo()} — ${this.nombreServicio()}: $${this.calcularPrecio()}`;
  }
}