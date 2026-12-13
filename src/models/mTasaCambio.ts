import type {
  iProveedorTasaCambio,
  iRespuestaDolarApi,
  iTasaCambio,
} from '../interfaces/iTasaCambio.js';

export interface iConfigTasaCambio {
  urlApi: string;
  tiempoEsperaMs?: number;
}

export class mTasaCambio implements iProveedorTasaCambio {
  protected static readonly CACHE_TTL_MS: number = 15 * 60 * 1000;

  protected _urlApi: string = 'https://ve.dolarapi.com/v1/dolares/oficial';
  protected _tiempoEsperaMs: number = 5000;
  protected _cache: iTasaCambio | null = null;
  protected _timestampCache: number = 0;

  constructor({ urlApi, tiempoEsperaMs = 5000 }: iConfigTasaCambio) {
    this.urlApi = urlApi;
    this.tiempoEsperaMs = tiempoEsperaMs;
  }

  set urlApi(valor: string) {
    const limpio = valor.trim();
    if (!limpio.startsWith('https://')) {
      throw new Error('La URL de la API de tasa de cambio debe usar HTTPS.');
    }
    this._urlApi = limpio;
    this.limpiarCache();
  }

  get urlApi(): string {
    return this._urlApi;
  }

  set tiempoEsperaMs(valor: number) {
    if (!Number.isInteger(valor) || valor < 1000) {
      throw new Error('El tiempo de espera debe ser un entero mayor o igual a 1000 ms.');
    }
    this._tiempoEsperaMs = valor;
  }

  get tiempoEsperaMs(): number {
    return this._tiempoEsperaMs;
  }

  public limpiarCache(): void {
    this._cache = null;
    this._timestampCache = 0;
  }

  protected cacheVigente(): boolean {
    if (!this._cache) {
      return false;
    }
    return Date.now() - this._timestampCache < mTasaCambio.CACHE_TTL_MS;
  }

  protected extraerTasaValida(datos: iRespuestaDolarApi): number {
    const candidatos = [datos.promedio, datos.venta, datos.compra];
    for (const candidato of candidatos) {
      if (typeof candidato === 'number' && Number.isFinite(candidato) && candidato > 0) {
        return candidato;
      }
    }
    throw new Error('La API no devolvió una tasa numérica válida.');
  }

  public async obtenerTasaOficial(): Promise<iTasaCambio> {
    if (this.cacheVigente() && this._cache) {
      return { ...this._cache };
    }

    const controlador = new AbortController();
    const temporizador = window.setTimeout(() => {
      controlador.abort();
    }, this._tiempoEsperaMs);

    try {
      const respuesta = await fetch(this._urlApi, {
        signal: controlador.signal,
        headers: {
          Accept: 'application/json',
        },
      });

      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status} al consultar tasa BCV.`);
      }

      const datos = (await respuesta.json()) as iRespuestaDolarApi;
      const tasa = this.extraerTasaValida(datos);

      const resultado: iTasaCambio = {
        tasa,
        fuente: (datos.nombre ?? 'BCV Oficial').trim() || 'BCV Oficial',
        fechaActualizacion: (datos.fechaActualizacion ?? '').trim(),
      };

      this._cache = resultado;
      this._timestampCache = Date.now();
      return { ...resultado };
    } finally {
      window.clearTimeout(temporizador);
    }
  }
}