import { cPresupuesto } from './controllers/cPresupuesto.js';
import { mPresupuesto } from './models/mPresupuesto.js';
import { mTasaCambio } from './models/mTasaCambio.js';
import { vPresupuesto } from './views/vPresupuesto.js';

const NUMERO_WHATSAPP_NEGOCIO = '584245776164';
const URL_DOLAR_API_BCV = 'https://ve.dolarapi.com/v1/dolares/oficial';

function inicializarAplicacion(): void {
  const modelo = new mPresupuesto({
    numeroWhatsApp: NUMERO_WHATSAPP_NEGOCIO,
    minimoEquiposDescuento: 3,
    porcentajeDescuento: 10,
  });

  const proveedorTasa = new mTasaCambio({
    urlApi: URL_DOLAR_API_BCV,
    tiempoEsperaMs: 5000,
  });

  const vista = new vPresupuesto({
    idCantidad: 'cantidadEquipos',
    idBtnEstimar: 'btnEstimar',
    idToggleBs: 'toggleConversionBs',
    idContenedorEquipos: 'contenedorEquipos',
    idAreaReporte: 'areaReporte',
    idFeedback: 'feedbackCalculadora',
  });

  const controlador = new cPresupuesto({
    modelo,
    vista,
    proveedorTasa,
  });

  controlador.iniciar();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarAplicacion);
} else {
  inicializarAplicacion();
}