# Servicios Peroza — Landing Page & Calculadora Polimórfica en TypeScript (MVC)

Sitio web en producción para **Servicios Peroza** (refrigeración y climatización profesional en Barquisimeto, Edo. Lara), migrado desde JavaScript vanilla a **TypeScript estricto** con **arquitectura MVC desacoplada por interfaces** y **polimorfismo orientado a objetos**.

🌐 **Sitio en producción:** [https://serviciosperoza.netlify.app](https://serviciosperoza.netlify.app)

---

## Arquitectura del Proyecto (MVC — Estilo UCLA)

El proyecto sigue una separación estricta de responsabilidades con prefijos convencionales (`i` Interfaces, `m` Modelos, `v` Vistas, `c` Controladores) y módulos ES2022 nativos:

```text
Landing-Page-Avanzada-De-Refrigeracion/
├── index.html                        # HTML semántico, SEO, Open Graph, JSON-LD y GA4
├── styles/
│   └── style.css                     # Estilos responsivos (probado hasta 360px) + @media print
├── resources/                        # Activos estáticos (logo, diploma, tarjeta de garantía)
├── src/
│   ├── interfaces/
│   │   ├── iEquipo.ts                # Tipos de dominio y contrato iEquipo
│   │   ├── iPresupuesto.ts           # Contratos iPresupuesto, iResumenPresupuesto e iVistaPresupuesto
│   │   └── iTasaCambio.ts            # Contrato iProveedorTasaCambio (DolarAPI BCV)
│   ├── models/
│   │   ├── mEquipo.ts                # Clase abstracta base con polimorfismo
│   │   ├── mAireAcondicionado.ts     # Subclase concreta (Climatización)
│   │   ├── mNevera.ts                # Subclase concreta (Refrigeración Doméstica)
│   │   ├── mVitrina.ts               # Subclase concreta (Refrigeración Comercial)
│   │   ├── mCuartoFrio.ts            # Subclase concreta (Refrigeración Industrial)
│   │   ├── mPresupuesto.ts           # Clase mayor que gestiona mEquipo[] sin if/else por tipo
│   │   └── mTasaCambio.ts            # Cliente resiliente para tasa oficial BCV (DolarAPI)
│   ├── views/
│   │   └── vPresupuesto.ts           # Renderizado seguro DOM (createElement/textContent) y eventos
│   ├── controllers/
│   │   └── cPresupuesto.ts           # Orquestación MVC, validación y fábrica polimórfica
│   └── main.ts                       # Punto de entrada e inyección de dependencias
├── dist/                             # JavaScript ES2022 compilado (generado por tsc, ignorado en Git)
├── tsconfig.json                     # Configuración estricta de TypeScript
├── package.json                      # Scripts de compilación y verificación de tipos
└── netlify.toml                      # Configuración opcional de build automático en Netlify