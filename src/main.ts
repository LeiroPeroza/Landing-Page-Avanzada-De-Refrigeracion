import { cPresupuesto } from './controllers/cPresupuesto.js';
import { mPresupuesto } from './models/mPresupuesto.js';
import { vPresupuesto } from './views/vPresupuesto.js';

const NUMERO_WHATSAPP_NEGOCIO = '584245776164';

function inicializarAplicacion(): void {
  const modelo = new mPresupuesto({
    numeroWhatsApp: NUMERO_WHATSAPP_NEGOCIO,
  });

  const vista = new vPresupuesto({
    idCantidad: 'cantidadEquipos',
    idBtnEstimar: 'btnEstimar',
    idContenedorEquipos: 'contenedorEquipos',
    idAreaReporte: 'areaReporte',
    idFeedback: 'feedbackCalculadora',
  });

  const controlador = new cPresupuesto({ modelo, vista });
  controlador.iniciar();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarAplicacion);
} else {
  inicializarAplicacion();
}