export interface iRespuestaDolarApi {
  fuente?: string;
  nombre?: string;
  compra?: number | null;
  venta?: number | null;
  promedio?: number | null;
  fechaActualizacion?: string;
}

export interface iTasaCambio {
  tasa: number;
  fuente: string;
  fechaActualizacion: string;
}

export interface iProveedorTasaCambio {
  urlApi: string;
  obtenerTasaOficial(): Promise<iTasaCambio>;
  limpiarCache(): void;
}