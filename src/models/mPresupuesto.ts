import type {
  iConfigPresupuesto,
  iConversionBolivares,
  iPresupuesto,
  iResumenPresupuesto,
} from '../interfaces/iPresupuesto.js';
import type { iTasaCambio } from '../interfaces/iTasaCambio.js';
import { mEquipo } from './mEquipo.js';

export class mPresupuesto implements iPresupuesto<mEquipo> {
  protected _numeroWhatsApp: string = '584245776164';
  protected _minimoEquiposDescuento: number = 3;
  protected _porcentajeDescuento: number = 10;
  protected _equipos: mEquipo[] = [];

  constructor({
    numeroWhatsApp,
    minimoEquiposDescuento = 3,
    porcentajeDescuento = 10,
  }: iConfigPresupuesto) {
    this.numeroWhatsApp = numeroWhatsApp;
    this.minimoEquiposDescuento = minimoEquiposDescuento;
    this.porcentajeDescuento = porcentajeDescuento;
  }

  set numeroWhatsApp(valor: string) {
    const limpio = valor.trim().replace(/\D/g, '');
    if (!limpio) {
      throw new Error('El número de WhatsApp no puede estar vacío.');
    }
    this._numeroWhatsApp = limpio;
  }

  get numeroWhatsApp(): string {
    return this._numeroWhatsApp;
  }

  set minimoEquiposDescuento(valor: number) {
    if (!Number.isInteger(valor) || valor < 2) {
      throw new Error('El mínimo de equipos para descuento debe ser un entero mayor o igual a 2.');
    }
    this._minimoEquiposDescuento = valor;
  }

  get minimoEquiposDescuento(): number {
    return this._minimoEquiposDescuento;
  }

  set porcentajeDescuento(valor: number) {
    if (!Number.isFinite(valor) || valor < 0 || valor > 50) {
      throw new Error('El porcentaje de descuento debe estar entre 0 y 50.');
    }
    this._porcentajeDescuento = valor;
  }

  get porcentajeDescuento(): number {
    return this._porcentajeDescuento;
  }

  protected redondearMoneda(valor: number): number {
    return Math.round(valor * 100) / 100;
  }

  protected formatearUSD(monto: number): string {
    return Number.isInteger(monto) ? String(monto) : monto.toFixed(2);
  }

  protected formatearBs(monto: number): string {
    return monto.toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  public agregarEquipo(equipo: mEquipo): void {
    this._equipos.push(equipo);
  }

  public limpiarEquipos(): void {
    this._equipos = [];
  }

  public obtenerEquipos(): readonly mEquipo[] {
    return [...this._equipos];
  }

  public cantidadEquipos(): number {
    return this._equipos.length;
  }

  public subtotalUSD(): number {
    const suma = this._equipos.reduce(
      (acumulado, equipo) => acumulado + equipo.calcularPrecio(),
      0,
    );
    return this.redondearMoneda(suma);
  }

  public porcentajeDescuentoAplicado(): number {
    return this._equipos.length >= this._minimoEquiposDescuento
      ? this._porcentajeDescuento
      : 0;
  }

  public montoDescuento(): number {
    const porcentaje = this.porcentajeDescuentoAplicado();
    if (porcentaje === 0) {
      return 0;
    }
    return this.redondearMoneda(this.subtotalUSD() * (porcentaje / 100));
  }

  public totalPagar(): number {
    return this.redondearMoneda(this.subtotalUSD() - this.montoDescuento());
  }

  public equipoMasCostoso(): mEquipo | null {
    if (this._equipos.length === 0) {
      return null;
    }

    let masCostoso = this._equipos[0];
    for (let i = 1; i < this._equipos.length; i++) {
      const actual = this._equipos[i];
      if (actual.calcularPrecio() > masCostoso.calcularPrecio()) {
        masCostoso = actual;
      }
    }

    return masCostoso;
  }

  public servicioMasCostoso(): number {
    const equipo = this.equipoMasCostoso();
    return equipo ? equipo.calcularPrecio() : 0;
  }

  protected calcularConversionBs(
    tasaCambio?: iTasaCambio | null,
  ): iConversionBolivares | null {
    if (!tasaCambio || !Number.isFinite(tasaCambio.tasa) || tasaCambio.tasa <= 0) {
      return null;
    }

    return {
      tasa: this.redondearMoneda(tasaCambio.tasa),
      totalBolivares: this.redondearMoneda(this.totalPagar() * tasaCambio.tasa),
      fuente: tasaCambio.fuente,
      fechaActualizacion: tasaCambio.fechaActualizacion,
    };
  }

  public generarMensajeWhatsApp(tasaCambio?: iTasaCambio | null): string {
    const lineasEquipos = this._equipos
      .map((equipo) => equipo.formatoWhatsApp())
      .join('\n');

    const porcentaje = this.porcentajeDescuentoAplicado();
    const descuento = this.montoDescuento();
    const conversion = this.calcularConversionBs(tasaCambio);

    const lineas: string[] = [
      'Hola Servicios Peroza, quiero agendar un servicio técnico.',
      '',
      'Detalle del presupuesto estimado:',
      lineasEquipos,
      '',
    ];

    if (porcentaje > 0) {
      lineas.push(`Subtotal: $${this.formatearUSD(this.subtotalUSD())} USD`);
      lineas.push(`Descuento por volumen (${porcentaje}%): -$${this.formatearUSD(descuento)} USD`);
    }

    lineas.push(`Total estimado: $${this.formatearUSD(this.totalPagar())} USD`);

    if (conversion) {
      lineas.push(
        `Equivalente referencial: Bs. ${this.formatearBs(conversion.totalBolivares)} (Tasa BCV: ${this.formatearBs(conversion.tasa)} Bs/USD)`,
      );
    }

    lineas.push(`Equipos registrados: ${this.cantidadEquipos()}`);
    lineas.push('(Monto referencial sujeto a diagnóstico técnico en sitio)');

    return lineas.join('\n');
  }

  public generarEnlaceWhatsApp(tasaCambio?: iTasaCambio | null): string {
    const mensaje = encodeURIComponent(this.generarMensajeWhatsApp(tasaCambio));
    return `https://wa.me/${this._numeroWhatsApp}?text=${mensaje}`;
  }

  public generarResumen(tasaCambio?: iTasaCambio | null): iResumenPresupuesto {
    const equipoMayor = this.equipoMasCostoso();
    const conversionBs = this.calcularConversionBs(tasaCambio);
    const mensajeWhatsApp = this.generarMensajeWhatsApp(tasaCambio);

    return {
      cantidadEquipos: this.cantidadEquipos(),
      detalles: this._equipos.map((equipo) => equipo.obtenerDetalle()),
      subtotalUSD: this.subtotalUSD(),
      porcentajeDescuento: this.porcentajeDescuentoAplicado(),
      montoDescuento: this.montoDescuento(),
      totalPagar: this.totalPagar(),
      servicioMasCostoso: equipoMayor ? equipoMayor.calcularPrecio() : 0,
      equipoMasCostoso: equipoMayor ? equipoMayor.obtenerDetalle() : null,
      conversionBs,
      mensajeWhatsApp,
      enlaceWhatsApp: `https://wa.me/${this._numeroWhatsApp}?text=${encodeURIComponent(mensajeWhatsApp)}`,
    };
  }
}