// Valores por defecto de la app.
// Lo que el usuario cambia en "Configuración" se guarda en localStorage y pisa estos valores.
// Si se agrega una clave nueva acá, aparece sola en los celulares que ya tenían la app
// (storage.js combina lo guardado con estos valores).
//
// Si cambia un valor por defecto que también tiene que cambiar en los celulares que ya
// guardaron su configuración, subir CONFIG_VERSION y agregar la migración en storage.js.

export const CONFIG_VERSION = 8;

export const DEFAULT_CONFIG = {
  version: CONFIG_VERSION,

  // Punto A: de donde sale la van.
  puntoA: 'Chaco 2625, Valentín Alsina, Lanús, Buenos Aires, Argentina',
  // Punto D: adonde vuelve la van al terminar.
  puntoD: 'Carpe Diem Art, Gdor. Carlos Tejedor 627, B1824 Lanús, Provincia de Buenos Aires, Argentina',
  // Nombres cortos de A y D que se ven en la pantalla (para buscar la ruta se usa la dirección completa).
  nombreA: 'Chaco',
  nombreD: 'Carpe Diem Art',

  // Precio por km recorrido, en USD. Igual para todos los tramos.
  precioKmUSD: 1,

  // Precio mínimo del viaje por km: si el total da menos, se cobra este monto.
  // (No se aplica a las tarifas fijas.)
  precioMinimo: {
    monto: 90000,
    moneda: 'ARS',
  },

  // Tarifas fijas: el total es siempre este monto en USD, sin sumar nada.
  // `destino`: se usa si no se escribe la dejada. `origen`: se usa si no se escribe la recogida.
  tarifasFijas: [
    { id: 'hotel-ezeiza', corto: 'Hotel → EZE', nombre: 'Hotel CABA → Aeropuerto Ezeiza', destino: 'Aeropuerto Internacional Ministro Pistarini (Ezeiza)', usd: 100 },
    { id: 'ezeiza-hotel', corto: 'EZE → Hotel', nombre: 'Aeropuerto Ezeiza → Hotel CABA', origen: 'Aeropuerto Internacional Ministro Pistarini (Ezeiza)', usd: 110 },
    { id: 'hotel-aeroparque', corto: 'Hotel → AEP', nombre: 'Hotel CABA → Aeroparque', destino: 'Aeroparque Jorge Newbery', usd: 80 },
    { id: 'aeroparque-hotel', corto: 'AEP → Hotel', nombre: 'Aeroparque → Hotel CABA', origen: 'Aeroparque Jorge Newbery', usd: 90 },
  ],

  // Viajes por agencia: el presupuesto no cambia, pero la agencia se queda con este %.
  // La app lo muestra (solo a ustedes) para ver cuánto queda neto.
  agenciaPorcentaje: 20,

  // Gastos variables aproximados (en pesos), para ver la ganancia de cada viaje.
  // Solo se muestran en la app, nunca en el mensaje. Se calculan según los km del viaje.
  costos: {
    choferHorasCada100Km: 2.5, // horas de Marcelo cada 100 km (solo si viaja Marcelo)
    choferPrecioHora: 14000,
    combustibleLitrosCada100Km: 11,
    combustiblePrecioLitro: 2490,
    peajesCada100Km: 7500, // aproximado
    // Marcelo y los peajes son "fijo mínimo": en viajes de menos de 100 km se cuentan igual que 100 km.
    aceiteCadaKm: 10000, // un cambio de aceite / service cada X km
    aceiteCosto: 800000,
    neumaticosCadaKm: 50000, // un juego de 4 neumáticos cada X km
    neumaticosCosto: 1000000,
    gastosFijosPorViaje: 3000, // garage, seguros, patente, CNRT, mecánico, VTV, etc. (por cada viaje)
    // La comisión de la agencia (agenciaPorcentaje) se suma solo si el viaje es por agencia.
  },

  // Chery (SUV personal de Cristian): se elige arriba de todo en cada viaje (por defecto, Van).
  // Sale y vuelve al punto A, siempre maneja Cristian y no hay viajes por agencia.
  // Lo que no está acá (tipo de cambio, redondeo, recargo country, precio del litro) es igual que en la Van.
  chery: {
    precioKmUSD: 0.7,
    precioMinimo: { monto: 65000, moneda: 'ARS' },
    // Tarifas fijas en USD, por id de tarifasFijas
    tarifasUSD: { 'hotel-ezeiza': 70, 'ezeiza-hotel': 75, 'hotel-aeroparque': 55, 'aeroparque-hotel': 65 },
    maxPasajeros: 4,
    // Gastos en pesos (los que no están acá se toman de los de la Van)
    costos: {
      combustibleLitrosCada100Km: 8,
      peajesCada100Km: 7500,
      aceiteCadaKm: 100, // $ 4.000 cada 100 km
      aceiteCosto: 4000,
      neumaticosCadaKm: 100, // $ 1.400 cada 100 km
      neumaticosCosto: 1400,
      gastosFijosPorViaje: 1800,
    },
  },

  // Botón "Calcular km": de dónde se sacan los km de la ruta.
  //   'osm'    → OpenStreetMap, gratis y sin clave (los km pueden diferir un poco de Google Maps).
  //   'google' → Google Maps (Routes API). Necesita una clave de API restringida al dominio de la app (ver README).
  distancias: {
    proveedor: 'osm',
    googleApiKey: '', // PENDIENTE: cargar cuando se cree la clave
  },

  // Peajes: cada `cadaKm` km se suma un peaje de `monto` (en `moneda`).
  // redondeo 'floor' = solo peajes completos (250 km / 100 = 2), 'ceil' = cualquier fracción cuenta (= 3).
  // En el mensaje siempre se informa que el precio incluye peajes.
  peajes: {
    cadaKm: 0, // PENDIENTE (0 = no se suman aparte)
    monto: 0, // PENDIENTE
    moneda: 'ARS', // PENDIENTE: 'USD' o 'ARS' (ARS se convierte con el tipo de cambio)
    redondeo: 'floor', // PENDIENTE: 'floor' o 'ceil'
  },

  // Espera incluida en el precio (se informa en el mensaje). El texto normal va siempre; si hay una
  // recogida en un aeropuerto (B o una parada; se detecta por las palabras clave de abajo) se agrega el de aeropuerto.
  esperaIncluida: {
    textoAeropuerto: 'En el aeropuerto, la espera es de 1 hora desde que aterriza el vuelo, al que le hacemos seguimiento.',
    textoNormal: 'La espera es de 15 minutos en domicilios y hoteles.',
  },
  // Palabras que indican que una dirección es un aeropuerto (sin importar mayúsculas ni acentos).
  // Las de 3 letras (EZE, AEP) tienen que aparecer como palabra suelta.
  palabrasAeropuerto: ['ezeiza', 'pistarini', 'aeroparque', 'newbery', 'EZE', 'AEP'],

  // Espera adicional (más allá de la incluida): horas × tarifa.
  esperaPorHoraUSD: 0, // PENDIENTE

  // Estacionamiento: se carga a mano en cada viaje. Este monto se precarga en cada presupuesto nuevo.
  estacionamiento: {
    montoPorDefecto: 0, // PENDIENTE: confirmar si pasa a ser un monto fijo
    moneda: 'ARS',
  },

  // Ajustes por chofer. Por ahora el selector no cambia el precio (todo en 0 y sin pantalla
  // de configuración). Cuando se definan, cada uno puede sumar un monto fijo, un monto por km
  // y/o un porcentaje sobre el precio de los km.
  // Dirección del Apps Script que guarda los viajes en Google Sheets (ver apps-script/).
  // Se carga en Configuración: no va en el código porque el repositorio es público.
  sheetUrl: '',

  choferes: {
    cristian: { nombre: 'Cristian', fijoUSD: 0, porKmUSD: 0, porcentaje: 0 }, // PENDIENTE
    marcelo: { nombre: 'Marcelo', fijoUSD: 0, porKmUSD: 0, porcentaje: 0 }, // PENDIENTE
  },

  // Recargo por recogida en country o barrio cerrado (se puede ajustar en cada viaje).
  countryPorcentaje: 15, // se puede cambiar en cada viaje

  // Hotel: noches × monto por noche.
  hotelPorNocheUSD: 0, // PENDIENTE

  // Ajuste general sobre el total (por ejemplo, inflación). 10 = +10%.
  ajusteGeneralPorcentaje: 0,

  // Botones de redondeo del total (↑ / ↓), en la moneda que se muestra.
  redondeo: {
    multiploUSD: 5, // redondea a múltiplos de USD 5
    multiploARS: 10000, // redondea a múltiplos de $ 10.000
  },

  // Tipo de cambio: pesos por 1 USD. Se cambia en Configuración.
  tipoCambio: 1550,

  // Plantilla del texto de WhatsApp. Variables disponibles: ver VARIABLES_PLANTILLA en format.js.
  // Si todas las variables de una línea quedan vacías (por ejemplo, sin fecha), esa línea se omite.
  plantillaWhatsApp: [
    '¡Hola! Te paso el presupuesto del viaje en {vehiculo}',
    '',
    '📍 Recorrido: {recorrido}',
    '📅 Fecha: {fecha}',
    '🕐 Hora: {hora}',
    '👥 Pasajeros: {pasajeros}',
    '',
    '✅ El precio incluye peajes y espera.',
    '⏱️ {espera}',
    '➕ También incluye: {extras}',
    '',
    '{desglose}',
    '',
    '💰 *Total: {total}* {equivalente}',
    '',
    'Cualquier consulta, quedo a disposición. ¡Gracias!',
  ].join('\n'),
};
