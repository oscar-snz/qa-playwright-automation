================================================================================
  QA Playwright Automation — Demoblaze.com E2E Purchase Flow
  readme.txt — Instrucciones de ejecución paso a paso
================================================================================

DESCRIPCIÓN
-----------
Este proyecto implementa pruebas automatizadas E2E (End-to-End) para el flujo
de compra en https://www.demoblaze.com/ utilizando Playwright con TypeScript y
el patrón Page Object Model (POM).

El flujo principal cubre:
  1. Navegar a la tienda y agregar 2 productos al carrito.
  2. Visualizar el carrito y verificar los productos.
  3. Completar el formulario de compra (nombre, país, ciudad, tarjeta, mes, año).
  4. Finalizar la compra y validar el mensaje de confirmación.

--------------------------------------------------------------------------------
REQUISITOS PREVIOS
------------------
  - Node.js >= 18.x  (https://nodejs.org)
  - npm >= 9.x       (incluido con Node.js)
  - Git              (opcional, para clonar el repositorio)
  - Acceso a Internet (los tests corren contra https://www.demoblaze.com)

Verificar versiones instaladas:
  > node --version
  > npm --version

--------------------------------------------------------------------------------
INSTALACIÓN
-----------
1. Clonar o descomprimir el repositorio en una carpeta local:
     > git clone https://github.com/<tu-usuario>/qa-playwright-automation.git
   O descomprimir el .zip / .rar en una carpeta de tu elección.

2. Abrir una terminal en la carpeta raíz del proyecto:
     > cd qa-playwright-automation

3. Instalar dependencias de Node.js:
     > npm install

4. Instalar los navegadores de Playwright (Chromium, Firefox):
     > npx playwright install chromium firefox

--------------------------------------------------------------------------------
EJECUCIÓN DE TESTS
------------------

▶ Ejecutar todos los tests (modo headless, navegador por defecto Chromium):
     > npm test
   o equivalente:
     > npx playwright test

▶ Ejecutar con interfaz gráfica (UI Mode):
     > npm run test:ui

▶ Ejecutar en modo headed (ver el navegador abrirse):
     > npm run test:headed

▶ Ejecutar en modo debug (paso a paso con inspector):
     > npm run test:debug

▶ Ejecutar sólo en Firefox:
     > npx playwright test --project=firefox

▶ Ejecutar sólo el test del flujo de compra:
     > npx playwright test tests/purchase.spec.ts

▶ Ejecutar un test específico por nombre:
     > npx playwright test -g "should add two products"

--------------------------------------------------------------------------------
REPORTE DE RESULTADOS
---------------------
1. Después de correr los tests se genera automáticamente un reporte HTML en:
     playwright-report/index.html

2. Para abrir el reporte en el navegador:
     > npm run test:report
   o equivalente:
     > npx playwright show-report

3. En caso de fallo, los artefactos (screenshots, videos, traces) se guardan en:
     test-results/

4. Para visualizar una trace de Playwright:
     > npx playwright show-trace test-results/<carpeta-del-test>/trace.zip

--------------------------------------------------------------------------------
ESTRUCTURA DEL PROYECTO
-----------------------
  qa-playwright-automation/
  ├── pages/
  │   ├── BasePage.ts        <- Clase base abstracta con acciones comunes
  │   ├── HomePage.ts        <- POM: página principal / listado de productos
  │   ├── ProductPage.ts     <- POM: página de detalle de producto
  │   ├── CartPage.ts        <- POM: carrito de compras
  │   └── CheckoutModal.ts   <- POM: modal de finalización de compra
  ├── tests/
  │   └── purchase.spec.ts   <- Suite de tests E2E del flujo de compra
  ├── utils/
  │   └── testData.ts        <- Datos de prueba centralizados (productos, form)
  ├── playwright.config.ts   <- Configuración de Playwright
  ├── package.json           <- Dependencias y scripts npm
  ├── tsconfig.json          <- Configuración TypeScript
  ├── readme.txt             <- Este archivo
  └── conclusiones.txt       <- Hallazgos y conclusiones

--------------------------------------------------------------------------------
DATOS DE PRUEBA
---------------
Los datos de prueba (productos y datos del formulario) se encuentran en:
  utils/testData.ts

Para cambiar los productos o la información del comprador, editar las constantes:
  PRODUCTS       — productos a agregar al carrito
  CHECKOUT_DATA  — datos del formulario de compra

================================================================================
