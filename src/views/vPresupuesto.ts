import type {
  iDetalleEquipo,
  iSolicitudEquipo,
  TipoEquipo,
  TipoServicio,
} from '../interfaces/iEquipo.js';
import type {
  iResumenPresupuesto,
  iVistaPresupuesto,
} from '../interfaces/iPresupuesto.js';

export interface iSelectoresVista {
  idCantidad: string;
  idBtnEstimar: string;
  idToggleBs: string;
  idContenedorEquipos: string;
  idAreaReporte: string;
  idFeedback: string;
}

export class vPresupuesto implements iVistaPresupuesto {
  protected static readonly OPCIONES_EQUIPO: ReadonlyArray<{
    valor: TipoEquipo;
    etiqueta: string;
  }> = [
    { valor: 'aire', etiqueta: 'Aire Acondicionado' },
    { valor: 'nevera', etiqueta: 'Nevera / Refrigerador' },
    { valor: 'vitrina', etiqueta: 'Vitrina Refrigerada' },
    { valor: 'cuarto', etiqueta: 'Cuarto Frío' },
  ];

  protected static readonly OPCIONES_SERVICIO: ReadonlyArray<{
    valor: TipoServicio;
    etiqueta: string;
  }> = [
    { valor: 'revision', etiqueta: 'Revisión' },
    { valor: 'lavado', etiqueta: 'Mantenimiento' },
    { valor: 'gas', etiqueta: 'Carga de Gas' },
    { valor: 'reparacion', etiqueta: 'Reparación Técnica' },
    { valor: 'instalacion', etiqueta: 'Instalación' },
  ];

  protected _inputCantidad: HTMLInputElement;
  protected _btnEstimar: HTMLButtonElement;
  protected _toggleBs: HTMLInputElement;
  protected _contenedorEquipos: HTMLElement;
  protected _areaReporte: HTMLElement;
  protected _feedback: HTMLElement;
  protected _timerCopiado: number | null = null;

  constructor({
    idCantidad,
    idBtnEstimar,
    idToggleBs,
    idContenedorEquipos,
    idAreaReporte,
    idFeedback,
  }: iSelectoresVista) {
    this._inputCantidad = this.obtenerElemento<HTMLInputElement>(idCantidad);
    this._btnEstimar = this.obtenerElemento<HTMLButtonElement>(idBtnEstimar);
    this._toggleBs = this.obtenerElemento<HTMLInputElement>(idToggleBs);
    this._contenedorEquipos = this.obtenerElemento<HTMLElement>(idContenedorEquipos);
    this._areaReporte = this.obtenerElemento<HTMLElement>(idAreaReporte);
    this._feedback = this.obtenerElemento<HTMLElement>(idFeedback);

    this._inputCantidad.addEventListener('input', () => {
      this.limpiarError();
    });
  }

  protected obtenerElemento<T extends HTMLElement>(id: string): T {
    const elemento = document.getElementById(id.trim());
    if (!elemento) {
      throw new Error(`No se encontró el elemento del DOM con id "${id}".`);
    }
    return elemento as T;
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

  protected formatearFechaTasa(iso: string): string {
    if (!iso) {
      return '';
    }
    const fecha = new Date(iso);
    if (Number.isNaN(fecha.getTime())) {
      return '';
    }
    return fecha.toLocaleDateString('es-VE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  public obtenerCantidadIngresada(): string {
    return this._inputCantidad.value;
  }

  public quiereConversionBs(): boolean {
    return this._toggleBs.checked;
  }

  public renderizarFormularios(cantidad: number): void {
    const fragmento = document.createDocumentFragment();

    for (let i = 1; i <= cantidad; i++) {
      fragmento.appendChild(this.crearTarjetaEquipo(i));
    }

    const contenedorAcciones = document.createElement('div');
    contenedorAcciones.className = 'calc-actions';

    const btnGenerar = document.createElement('button');
    btnGenerar.type = 'button';
    btnGenerar.className = 'btn-primary';
    btnGenerar.dataset.accion = 'generar-presupuesto';
    btnGenerar.textContent = 'Generar Presupuesto';

    contenedorAcciones.appendChild(btnGenerar);
    fragmento.appendChild(contenedorAcciones);

    this._contenedorEquipos.replaceChildren(fragmento);
  }

  protected crearTarjetaEquipo(indice: number): HTMLElement {
    const fila = document.createElement('div');
    fila.className = 'equipo-item';
    fila.dataset.numero = String(indice);

    const etiqueta = document.createElement('span');
    etiqueta.className = 'equipo-label';
    etiqueta.textContent = `Equipo #${indice}`;

    const selectTipo = this.crearSelect(
      `tipo${indice}`,
      'select-type',
      `Tipo del equipo ${indice}`,
      vPresupuesto.OPCIONES_EQUIPO,
    );

    const selectServicio = this.crearSelect(
      `srv${indice}`,
      'select-service',
      `Servicio para el equipo ${indice}`,
      vPresupuesto.OPCIONES_SERVICIO,
    );

    const precio = document.createElement('span');
    precio.className = 'equipo-precio';
    precio.dataset.precioEquipo = String(indice);
    precio.textContent = '--';

    fila.append(etiqueta, selectTipo, selectServicio, precio);
    return fila;
  }

  protected crearSelect<T extends string>(
    id: string,
    clase: string,
    ariaLabel: string,
    opciones: ReadonlyArray<{ valor: T; etiqueta: string }>,
  ): HTMLSelectElement {
    const select = document.createElement('select');
    select.id = id;
    select.className = clase;
    select.setAttribute('aria-label', ariaLabel);

    for (const opcion of opciones) {
      const optionEl = document.createElement('option');
      optionEl.value = opcion.valor;
      optionEl.textContent = opcion.etiqueta;
      select.appendChild(optionEl);
    }

    return select;
  }

  public actualizarPrecioTarjeta(numero: number, precio: number): void {
    const badge = this._contenedorEquipos.querySelector<HTMLElement>(
      `[data-precio-equipo="${numero}"]`,
    );
    if (!badge) {
      return;
    }
    badge.textContent = `$${this.formatearUSD(precio)}`;
  }

  public capturarEquipos(): iSolicitudEquipo[] {
    const tarjetas =
      this._contenedorEquipos.querySelectorAll<HTMLElement>('.equipo-item');
    const equipos: iSolicitudEquipo[] = [];

    tarjetas.forEach((tarjeta, indice) => {
      const selectTipo = tarjeta.querySelector<HTMLSelectElement>('.select-type');
      const selectServicio =
        tarjeta.querySelector<HTMLSelectElement>('.select-service');

      if (!selectTipo || !selectServicio) {
        return;
      }

      equipos.push({
        numero: indice + 1,
        tipo: selectTipo.value as TipoEquipo,
        servicio: selectServicio.value as TipoServicio,
      });
    });

    return equipos;
  }

  public mostrarReporte(
    resumen: iResumenPresupuesto,
    avisoTasa: string | null = null,
  ): void {
    const fragmento = document.createDocumentFragment();

    const cabeceraImpresion = document.createElement('div');
    cabeceraImpresion.className = 'report-print-header';

    const marcaPrint = document.createElement('strong');
    marcaPrint.textContent = 'Servicios Peroza — Refrigeración y Climatización';

    const datosPrint = document.createElement('p');
    const hoy = new Date().toLocaleDateString('es-VE');
    datosPrint.textContent = `Barquisimeto, Edo. Lara · +58 424-5776164 · Fecha: ${hoy}`;

    cabeceraImpresion.append(marcaPrint, datosPrint);

    const titulo = document.createElement('h3');
    titulo.textContent = 'Presupuesto Estimado';

    const bloqueTotal = document.createElement('div');
    bloqueTotal.className = 'report-total-block';

    if (resumen.porcentajeDescuento > 0) {
      const badgeDescuento = document.createElement('span');
      badgeDescuento.className = 'report-discount-badge';
      badgeDescuento.textContent = `${resumen.porcentajeDescuento}% de descuento aplicado por volumen`;

      const lineaSubtotal = document.createElement('p');
      lineaSubtotal.className = 'report-subtotal-line';
      lineaSubtotal.textContent = `Subtotal: $${this.formatearUSD(resumen.subtotalUSD)} USD · Ahorro: -$${this.formatearUSD(resumen.montoDescuento)} USD`;

      bloqueTotal.append(badgeDescuento, lineaSubtotal);
    }

    const etiquetaTotal = document.createElement('span');
    etiquetaTotal.className = 'report-total-label';
    etiquetaTotal.textContent = 'Total estimado a pagar';

    const montoTotal = document.createElement('p');
    montoTotal.className = 'report-total-amount';
    montoTotal.textContent = `$${this.formatearUSD(resumen.totalPagar)} `;

    const moneda = document.createElement('span');
    moneda.className = 'report-currency';
    moneda.textContent = 'USD';
    montoTotal.appendChild(moneda);

    bloqueTotal.append(etiquetaTotal, montoTotal);

    if (resumen.conversionBs) {
      const montoBs = document.createElement('p');
      montoBs.className = 'report-bs-amount';
      montoBs.textContent = `Equivalente referencial: Bs. ${this.formatearBs(resumen.conversionBs.totalBolivares)}`;

      const detalleTasa = document.createElement('small');
      detalleTasa.className = 'report-bs-rate';
      const fechaFormateada = this.formatearFechaTasa(
        resumen.conversionBs.fechaActualizacion,
      );
      detalleTasa.textContent = fechaFormateada
        ? `Tasa BCV (${resumen.conversionBs.fuente}): ${this.formatearBs(resumen.conversionBs.tasa)} Bs/USD · Actualizado: ${fechaFormateada}`
        : `Tasa BCV (${resumen.conversionBs.fuente}): ${this.formatearBs(resumen.conversionBs.tasa)} Bs/USD`;

      bloqueTotal.append(montoBs, detalleTasa);
    } else if (avisoTasa) {
      const alertaTasa = document.createElement('small');
      alertaTasa.className = 'report-rate-warning';
      alertaTasa.textContent = avisoTasa;
      bloqueTotal.appendChild(alertaTasa);
    }

    const lista = document.createElement('ul');
    lista.className = 'report-list';

    for (const detalle of resumen.detalles) {
      lista.appendChild(this.crearItemDetalle(detalle));
    }

    const meta = document.createElement('div');
    meta.className = 'report-meta';

    const pMasCaro = document.createElement('p');
    const etiquetaMasCaro = document.createTextNode('Servicio más costoso: ');
    const valorMasCaro = document.createElement('strong');
    valorMasCaro.textContent = resumen.equipoMasCostoso
      ? `$${this.formatearUSD(resumen.servicioMasCostoso)} (${resumen.equipoMasCostoso.nombreTipo} — ${resumen.equipoMasCostoso.nombreServicio})`
      : `$${this.formatearUSD(resumen.servicioMasCostoso)}`;
    pMasCaro.append(etiquetaMasCaro, valorMasCaro);

    const pNota = document.createElement('p');
    pNota.className = 'report-disclaimer';
    pNota.textContent = `Basado en ${resumen.cantidadEquipos} equipo(s) registrados. Monto referencial sujeto a diagnóstico técnico en sitio.`;

    meta.append(pMasCaro, pNota);

    const acciones = document.createElement('div');
    acciones.className = 'report-actions';

    const enlaceWhatsApp = document.createElement('a');
    enlaceWhatsApp.href = resumen.enlaceWhatsApp;
    enlaceWhatsApp.className = 'btn-primary btn-whatsapp-report';
    enlaceWhatsApp.target = '_blank';
    enlaceWhatsApp.rel = 'noopener noreferrer';

    const iconoWa = document.createElement('i');
    iconoWa.className = 'fab fa-whatsapp';
    iconoWa.setAttribute('aria-hidden', 'true');
    enlaceWhatsApp.append(iconoWa, document.createTextNode(' Agendar por WhatsApp'));

    const btnCopiar = document.createElement('button');
    btnCopiar.type = 'button';
    btnCopiar.className = 'btn-report-secondary';
    btnCopiar.dataset.accion = 'copiar-presupuesto';

    const iconoCopiar = document.createElement('i');
    iconoCopiar.className = 'fas fa-copy';
    iconoCopiar.setAttribute('aria-hidden', 'true');
    btnCopiar.append(iconoCopiar, document.createTextNode(' Copiar resumen'));

    const btnImprimir = document.createElement('button');
    btnImprimir.type = 'button';
    btnImprimir.className = 'btn-report-secondary';
    btnImprimir.dataset.accion = 'imprimir-presupuesto';

    const iconoImprimir = document.createElement('i');
    iconoImprimir.className = 'fas fa-print';
    iconoImprimir.setAttribute('aria-hidden', 'true');
    btnImprimir.append(iconoImprimir, document.createTextNode(' Descargar / Imprimir'));

    acciones.append(enlaceWhatsApp, btnCopiar, btnImprimir);

    fragmento.append(cabeceraImpresion, titulo, bloqueTotal, lista, meta, acciones);

    this._areaReporte.replaceChildren(fragmento);
    this._areaReporte.hidden = false;

    window.setTimeout(() => {
      this._areaReporte.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }

  protected crearItemDetalle(detalle: iDetalleEquipo): HTMLLIElement {
    const item = document.createElement('li');
    item.className = 'report-item';

    const cabecera = document.createElement('div');
    cabecera.className = 'report-item-header';

    const nombre = document.createElement('strong');
    nombre.textContent = `Equipo #${detalle.numero} — ${detalle.nombreTipo} · ${detalle.nombreServicio}`;

    const precio = document.createElement('span');
    precio.className = 'report-item-price';
    precio.textContent = `$${this.formatearUSD(detalle.precio)}`;

    cabecera.append(nombre, precio);

    const descripcion = document.createElement('small');
    descripcion.className = 'report-tech-detail';
    descripcion.textContent = detalle.detalleTecnico;

    item.append(cabecera, descripcion);
    return item;
  }

  public ocultarReporte(): void {
    this._areaReporte.hidden = true;
    this._areaReporte.replaceChildren();
  }

  public mostrarCargandoReporte(cargando: boolean): void {
    const boton = this._contenedorEquipos.querySelector<HTMLButtonElement>(
      '[data-accion="generar-presupuesto"]',
    );
    if (!boton) {
      return;
    }
    boton.disabled = cargando;
    boton.textContent = cargando
      ? 'Consultando tasa BCV...'
      : 'Generar Presupuesto';
  }

  public mostrarError(mensaje: string): void {
    this._feedback.textContent = mensaje.trim();
    this._feedback.hidden = false;
    this._inputCantidad.setAttribute('aria-invalid', 'true');
  }

  public limpiarError(): void {
    this._feedback.textContent = '';
    this._feedback.hidden = true;
    this._inputCantidad.removeAttribute('aria-invalid');
  }

  public mostrarFeedbackCopiado(exito: boolean): void {
    const boton = this._areaReporte.querySelector<HTMLButtonElement>(
      '[data-accion="copiar-presupuesto"]',
    );
    if (!boton) {
      return;
    }

    if (this._timerCopiado !== null) {
      window.clearTimeout(this._timerCopiado);
    }

    const icono = document.createElement('i');
    icono.className = exito ? 'fas fa-check' : 'fas fa-exclamation-triangle';
    icono.setAttribute('aria-hidden', 'true');

    boton.replaceChildren(
      icono,
      document.createTextNode(exito ? ' ¡Resumen copiado!' : ' No se pudo copiar'),
    );

    this._timerCopiado = window.setTimeout(() => {
      const iconoOriginal = document.createElement('i');
      iconoOriginal.className = 'fas fa-copy';
      iconoOriginal.setAttribute('aria-hidden', 'true');
      boton.replaceChildren(iconoOriginal, document.createTextNode(' Copiar resumen'));
      this._timerCopiado = null;
    }, 2500);
  }

  public enfocarCantidad(): void {
    this._inputCantidad.focus();
  }

  public alSolicitarFormularios(manejador: () => void): void {
    this._btnEstimar.addEventListener('click', manejador);
    this._inputCantidad.addEventListener('keydown', (evento: KeyboardEvent) => {
      if (evento.key === 'Enter') {
        evento.preventDefault();
        manejador();
      }
    });
  }

  public alCambiarSeleccionEquipo(
    manejador: (solicitud: iSolicitudEquipo) => void,
  ): void {
    this._contenedorEquipos.addEventListener('change', (evento: Event) => {
      const objetivo = evento.target as HTMLElement | null;
      const tarjeta = objetivo?.closest<HTMLElement>('.equipo-item');
      if (!tarjeta) {
        return;
      }

      const numero = Number(tarjeta.dataset.numero);
      const selectTipo = tarjeta.querySelector<HTMLSelectElement>('.select-type');
      const selectServicio =
        tarjeta.querySelector<HTMLSelectElement>('.select-service');

      if (!Number.isInteger(numero) || !selectTipo || !selectServicio) {
        return;
      }

      manejador({
        numero,
        tipo: selectTipo.value as TipoEquipo,
        servicio: selectServicio.value as TipoServicio,
      });
    });
  }

  public alGenerarPresupuesto(manejador: () => void): void {
    this._contenedorEquipos.addEventListener('click', (evento: MouseEvent) => {
      const objetivo = evento.target as HTMLElement | null;
      if (objetivo?.closest('[data-accion="generar-presupuesto"]')) {
        manejador();
      }
    });
  }

  public alCopiarPresupuesto(manejador: () => void): void {
    this._areaReporte.addEventListener('click', (evento: MouseEvent) => {
      const objetivo = evento.target as HTMLElement | null;
      if (objetivo?.closest('[data-accion="copiar-presupuesto"]')) {
        manejador();
      }
    });
  }

  public alImprimirPresupuesto(manejador: () => void): void {
    this._areaReporte.addEventListener('click', (evento: MouseEvent) => {
      const objetivo = evento.target as HTMLElement | null;
      if (objetivo?.closest('[data-accion="imprimir-presupuesto"]')) {
        manejador();
      }
    });
  }
}