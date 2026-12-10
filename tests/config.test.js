import { test, igual, verdadero } from './runner.js';
import { DEFAULT_CONFIG } from '../js/config.js';
import { validarConfig } from '../js/validar.js';
import { combinar, importarJSON, exportarJSON, migrar } from '../js/storage.js';

const copia = () => JSON.parse(JSON.stringify(DEFAULT_CONFIG));

test('la configuración por defecto es válida', () => {
  igual(validarConfig(DEFAULT_CONFIG), []);
});

test('valida negativos, no numéricos y opciones', () => {
  const c = copia();
  c.precioKmUSD = -1;
  c.peajes.monto = NaN;
  c.peajes.redondeo = 'medio';
  c.countryPorcentaje = 150;
  c.puntoA = ' ';
  c.puntoD = '';
  c.precioMinimo.monto = -1;
  c.agenciaPorcentaje = 120;
  c.tarifasFijas[0].usd = NaN;
  const campos = validarConfig(c).map((e) => e.campo);
  igual(
    campos.sort(),
    ['agenciaPorcentaje', 'countryPorcentaje', 'peajes.monto', 'peajes.redondeo', 'precioKmUSD', 'precioMinimo.monto', 'puntoA', 'puntoD', 'tarifasFijas.0.usd'].sort()
  );

});

test('la plantilla tiene que incluir {total}', () => {
  const c = copia();
  c.plantillaWhatsApp = 'Hola';
  verdadero(validarConfig(c).some((e) => e.campo === 'plantillaWhatsApp'));
});

test('combinar: lo guardado pisa, las claves nuevas toman el valor por defecto', () => {
  const r = combinar(DEFAULT_CONFIG, { precioKmUSD: 7, peajes: { monto: 3000 }, claveVieja: 1 });
  igual(r.precioKmUSD, 7);
  igual(r.peajes.monto, 3000);
  igual(r.peajes.cadaKm, DEFAULT_CONFIG.peajes.cadaKm);
  igual('claveVieja' in r, false);
  igual(r.plantillaWhatsApp, DEFAULT_CONFIG.plantillaWhatsApp);
});

test('exportar e importar ida y vuelta', () => {
  const c = copia();
  c.precioKmUSD = 6.5;
  const r = importarJSON(exportarJSON(c));
  igual(r.config.precioKmUSD, 6.5);
});

test('importar rechaza JSON roto o con valores inválidos', () => {
  verdadero(importarJSON('{no es json').errores.length === 1);
  verdadero(importarJSON(JSON.stringify({ config: { precioKmUSD: -5 } })).errores.length >= 1);
});

test('cálculo de km: OSM por defecto; Google exige clave', () => {
  igual(DEFAULT_CONFIG.distancias.proveedor, 'osm');
  const c = copia();
  c.distancias.proveedor = 'google';
  igual(validarConfig(c).map((e) => e.campo), ['distancias.googleApiKey']);
  c.distancias.googleApiKey = 'AIza-prueba';
  igual(validarConfig(c), []);
});

test('valores nuevos por defecto', () => {
  igual(DEFAULT_CONFIG.precioKmUSD, 1);
  igual(DEFAULT_CONFIG.precioMinimo, { monto: 90000, moneda: 'ARS' });
  igual(DEFAULT_CONFIG.agenciaPorcentaje, 20);
  igual(DEFAULT_CONFIG.tarifasFijas.map((t) => [t.corto, t.usd]), [['Hotel → EZE', 100], ['EZE → Hotel', 110], ['Hotel → AEP', 80], ['AEP → Hotel', 90]]);
  verdadero(DEFAULT_CONFIG.puntoA.startsWith('Chaco 2625, Valentín Alsina'));
  verdadero(DEFAULT_CONFIG.puntoD.startsWith('Carpe Diem Art, Gdor. Carlos Tejedor 627'));
});

test('migración v1 → v2: toma el precio por km, el punto A y la plantilla nuevos; conserva lo demás', () => {
  const v1 = { version: 1, precioKmUSD: 5, puntoA: 'Chaco 2625, Lanús', plantillaWhatsApp: 'vieja {total}', tipoCambio: 1300, countryPorcentaje: 8 };
  const r = combinar(DEFAULT_CONFIG, migrar(v1));
  igual(r.precioKmUSD, 1);
  igual(r.puntoA, DEFAULT_CONFIG.puntoA);
  igual(r.plantillaWhatsApp, DEFAULT_CONFIG.plantillaWhatsApp);
  igual(r.countryPorcentaje, 8);
  igual(r.version, 9);
  // Una configuración actual guardada no se toca
  const v3 = combinar(DEFAULT_CONFIG, migrar({ ...r, precioKmUSD: 1.5, tipoCambio: 1600 }));
  igual(v3.precioKmUSD, 1.5);
  igual(v3.tipoCambio, 1600);
});

test('migración v2 → v3: tipo de cambio 1550 y nombres cortos de A y D', () => {
  const v2 = { version: 2, tipoCambio: 1150, countryPorcentaje: 8, redondeo: { activo: true, multiploUSD: 10, multiploARS: 1000 } };
  const r = combinar(DEFAULT_CONFIG, migrar(v2));
  igual(r.tipoCambio, 1550);
  igual(r.countryPorcentaje, 8);
  igual(r.redondeo, { multiploUSD: 10, multiploARS: 10000 });
  igual(r.nombreA, 'Chaco');
  igual(r.nombreD, 'Carpe Diem Art');
});

test('migración v3 → v4: el redondeo en pesos pasa a $ 10.000 y el de USD se mantiene', () => {
  const v3 = { version: 3, redondeo: { multiploUSD: 10, multiploARS: 1000 } };
  const r = combinar(DEFAULT_CONFIG, migrar(v3));
  igual(r.redondeo, { multiploUSD: 10, multiploARS: 10000 });
  igual(r.version, 9);
});

test('migración v4 → v5: 4 tarifas fijas, conservando los precios que ya estaban cargados', () => {
  const v4 = { version: 4, tarifasFijas: [
    { id: 'hotel-ezeiza', corto: 'Hotel → Ezeiza', nombre: 'x', destino: 'y', usd: 105 },
    { id: 'hotel-aeroparque', corto: 'Hotel → Aeroparque', nombre: 'x', destino: 'y', usd: 85 },
  ] };
  const r = combinar(DEFAULT_CONFIG, migrar(v4));
  igual(r.tarifasFijas.map((t) => [t.id, t.corto, t.usd]), [
    ['hotel-ezeiza', 'Hotel → EZE', 105],
    ['ezeiza-hotel', 'EZE → Hotel', 110],
    ['hotel-aeroparque', 'Hotel → AEP', 85],
    ['aeroparque-hotel', 'AEP → Hotel', 90],
  ]);
  igual(r.version, 9);
});

test('recargo country: 15% por defecto; la migración v5 → v6 cambia el 5% viejo y respeta otros valores', () => {
  igual(DEFAULT_CONFIG.countryPorcentaje, 15);
  igual(combinar(DEFAULT_CONFIG, migrar({ version: 5, countryPorcentaje: 5 })).countryPorcentaje, 15);
  igual(combinar(DEFAULT_CONFIG, migrar({ version: 5, countryPorcentaje: 8 })).countryPorcentaje, 8);
  igual(combinar(DEFAULT_CONFIG, migrar({ version: 6, countryPorcentaje: 5 })).countryPorcentaje, 5, 'ya migrada: se respeta');
});

test('migración v6 → v7: peajes de la Van a $ 7.500, mensaje con {vehiculo} y valores de la Chery', () => {
  const v6 = { version: 6, costos: { peajesCada100Km: 7000, combustibleLitrosCada100Km: 12 }, plantillaWhatsApp: '¡Hola! Te paso el presupuesto del viaje en van 🚐\n{total}' };
  const r = combinar(DEFAULT_CONFIG, migrar(v6));
  igual(r.costos.peajesCada100Km, 7500);
  igual(r.costos.combustibleLitrosCada100Km, 12, 'lo demás se respeta');
  igual(r.costos.gastosFijosPorViaje, 3000);
  igual(r.plantillaWhatsApp, '¡Hola! Te paso el presupuesto del viaje en {vehiculo}\n{total}');
  igual(r.chery.precioKmUSD, 0.7);
  igual(r.chery.tarifasUSD['ezeiza-hotel'], 75);
  igual(combinar(DEFAULT_CONFIG, migrar({ version: 6, costos: { peajesCada100Km: 8000 } })).costos.peajesCada100Km, 8000, 'otro valor se respeta');
  igual(validarConfig(r), []);
});

test('migración v7 → v8: textos de espera nuevos, salvo que se hayan cambiado', () => {
  const r = combinar(DEFAULT_CONFIG, migrar({ version: 7, esperaIncluida: { textoNormal: 'La espera es de 15 minutos.', textoAeropuerto: 'La espera es de 1 hora desde que aterriza el vuelo, al que le hacemos seguimiento.' } }));
  igual(r.esperaIncluida, DEFAULT_CONFIG.esperaIncluida);
  const p = combinar(DEFAULT_CONFIG, migrar({ version: 7, esperaIncluida: { textoNormal: 'Mi texto', textoAeropuerto: 'Otro' } }));
  igual(p.esperaIncluida.textoNormal, 'Mi texto');
  igual(p.esperaIncluida.textoAeropuerto, 'Otro');
});

test('migración v8 → v9: el texto de aeropuerto vuelve a ir solo', () => {
  const r = combinar(DEFAULT_CONFIG, migrar({ version: 8, esperaIncluida: { textoNormal: 'La espera es de 15 minutos en domicilios y hoteles.', textoAeropuerto: 'En el aeropuerto, la espera es de 1 hora desde que aterriza el vuelo, al que le hacemos seguimiento.' } }));
  igual(r.esperaIncluida.textoAeropuerto, 'La espera es de 1 hora desde que aterriza el vuelo, al que le hacemos seguimiento.');
  igual(r.esperaIncluida.textoNormal, 'La espera es de 15 minutos en domicilios y hoteles.');
});
