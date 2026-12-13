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
  protected _contenedorEquipos: HTMLElement;
  protected _areaReporte: HTMLElement;
  protected _feedback: HTMLElement;

  constructor({
    idCantidad,
    idBtnEstimar,
    idContenedorEquipos,
    idAreaReporte,
    idFeedback,
  }: iSelectoresVista) {
    this._inputCantidad = this.obtenerElemento<HTMLInputElement>(idCantidad);
    this._btnEstimar = this.obtenerElemento<HTMLButtonElement>(idBtnEstimar);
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

  public obtenerCantidadIngresada(): string {
    return this._inputCantidad.value;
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

    fila.append(etiqueta, selectTipo, selectServicio);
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

  public mostrarReporte(resumen: iResumenPresupuesto): void {
    const fragmento = document.createDocumentFragment();

    const titulo = document.createElement('h3');
    titulo.textContent = 'Presupuesto Estimado';

    const bloqueTotal = document.createElement('div');
    bloqueTotal.className = 'report-total-block';

    const etiquetaTotal = document.createElement('span');
    etiquetaTotal.className = 'report-total-label';
    etiquetaTotal.textContent = 'Total estimado a pagar';

    const montoTotal = document.createElement('p');
    montoTotal.className = 'report-total-amount';
    montoTotal.textContent = `$${resumen.totalPagar} `;

    const moneda = document.createElement('span');
    moneda.className = 'report-currency';
    moneda.textContent = 'USD';
    montoTotal.appendChild(moneda);

    bloqueTotal.append(etiquetaTotal, montoTotal);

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
      ? `$${resumen.servicioMasCostoso} (${resumen.equipoMasCostoso.nombreTipo} — ${resumen.equipoMasCostoso.nombreServicio})`
      : `$${resumen.servicioMasCostoso}`;
    pMasCaro.append(etiquetaMasCaro, valorMasCaro);

    const pNota = document.createElement('p');
    pNota.className = 'report-disclaimer';
    pNota.textContent = `Basado en ${resumen.cantidadEquipos} equipo(s) registrados. Monto referencial sujeto a diagnóstico técnico en sitio.`;

    meta.append(pMasCaro, pNota);

    const enlaceWhatsApp = document.createElement('a');
    enlaceWhatsApp.href = resumen.enlaceWhatsApp;
    enlaceWhatsApp.className = 'btn-primary btn-whatsapp-report';
    enlaceWhatsApp.target = '_blank';
    enlaceWhatsApp.rel = 'noopener noreferrer';

    const iconoWa = document.createElement('i');
    iconoWa.className = 'fab fa-whatsapp';
    iconoWa.setAttribute('aria-hidden', 'true');

    enlaceWhatsApp.append(iconoWa, document.createTextNode(' Agendar por WhatsApp'));

    fragmento.append(titulo, bloqueTotal, lista, meta, enlaceWhatsApp);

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
    precio.textContent = `$${detalle.precio}`;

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

  public alGenerarPresupuesto(manejador: () => void): void {
    this._contenedorEquipos.addEventListener('click', (evento: MouseEvent) => {
      const objetivo = evento.target as HTMLElement | null;
      if (objetivo?.closest('[data-accion="generar-presupuesto"]')) {
        manejador();
      }
    });
  }
}