import type {
  iDatosEquipo,
  iDetalleEquipo,
  iEquipo,
  TipoEquipo,
  TipoServicio,
} from '../interfaces/iEquipo.js';

export const NOMBRES_SERVICIO: Readonly<Record<TipoServicio, string>> = {
  revision: 'Revisión',
  lavado: 'Mantenimiento',
  gas: 'Carga de Gas',
  reparacion: 'Reparación Técnica',
  instalacion: 'Instalación',
};

export abstract class mEquipo implements iEquipo {
  protected _numero: number = 1;
  protected _servicio: TipoServicio = 'revision';

  constructor({ numero, servicio }: iDatosEquipo) {
    this.numero = numero;
    this.servicio = servicio;
  }

  set numero(valor: number) {
    if (!Number.isInteger(valor) || valor < 1) {
      throw new Error('El número de equipo debe ser un entero mayor o igual a 1.');
    }
    this._numero = valor;
  }

  get numero(): number {
    return this._numero;
  }

  set servicio(valor: TipoServicio) {
    const limpio = valor.trim() as TipoServicio;
    if (!(limpio in NOMBRES_SERVICIO)) {
      throw new Error(`Servicio técnico no válido: ${valor}`);
    }
    this._servicio = limpio;
  }

  get servicio(): TipoServicio {
    return this._servicio;
  }

  public nombreServicio(): string {
    return NOMBRES_SERVICIO[this._servicio];
  }

  public obtenerDetalle(): iDetalleEquipo {
    return {
      numero: this._numero,
      tipo: this.tipo,
      nombreTipo: this.nombreTipo(),
      servicio: this._servicio,
      nombreServicio: this.nombreServicio(),
      precio: this.calcularPrecio(),
      detalleTecnico: this.detalleTecnico(),
    };
  }

  public abstract get tipo(): TipoEquipo;
  public abstract nombreTipo(): string;
  public abstract calcularPrecio(): number;
  public abstract detalleTecnico(): string;
  public abstract formatoWhatsApp(): string;
}