export type TipoEquipo = 'aire' | 'nevera' | 'vitrina' | 'cuarto';

export type TipoServicio =
  | 'revision'
  | 'lavado'
  | 'gas'
  | 'reparacion'
  | 'instalacion';

export interface iDatosEquipo {
  numero: number;
  servicio: TipoServicio;
}

export interface iSolicitudEquipo extends iDatosEquipo {
  tipo: TipoEquipo;
}

export interface iDetalleEquipo {
  numero: number;
  tipo: TipoEquipo;
  nombreTipo: string;
  servicio: TipoServicio;
  nombreServicio: string;
  precio: number;
  detalleTecnico: string;
}

export interface iEquipo {
  numero: number;
  servicio: TipoServicio;
  readonly tipo: TipoEquipo;
  nombreTipo(): string;
  nombreServicio(): string;
  calcularPrecio(): number;
  detalleTecnico(): string;
  formatoWhatsApp(): string;
  obtenerDetalle(): iDetalleEquipo;
}