/**
 * Puente Gmail → Mis Finanzas uwu
 *
 * Este script vive DENTRO de tu cuenta de Google. Lee los correos de BancoEstado
 * y devuelve los pagos detectados a la app (https://.../finanzas-uwu/).
 * Tu contraseña nunca se comparte con nadie: Google te pide permiso a ti.
 *
 * Instrucciones de instalación en README.md (raíz del repo).
 */

// 1) Cambia esto por una clave larga y secreta (ej: "uwu-finanzas-2027-xyz")
const TOKEN = 'CAMBIA_ESTE_TOKEN';

const DIAS_POR_DEFECTO = 45;
const MAX_CORREOS = 60;

function doGet(e) {
  const p = (e && e.parameter) || {};
  const callback = p.callback || '';

  if (p.token !== TOKEN) {
    return responder_({ok: false, error: 'Token incorrecto'}, callback);
  }

  try {
    const days = Math.min(180, Math.max(1, Number(p.days) || DIAS_POR_DEFECTO));
    const payments = buscarPagos_(days);
    return responder_({ok: true, payments: payments, updated: new Date().toISOString()}, callback);
  } catch (err) {
    return responder_({ok: false, error: String(err)}, callback);
  }
}

function responder_(obj, callback) {
  const txt = JSON.stringify(obj);
  if (callback) {
    // solo permitimos nombres de función seguros (JSONP)
    if (!/^[A-Za-z0-9_$]+$/.test(callback)) {
      return ContentService.createTextOutput(txt).setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(callback + '(' + txt + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(txt).setMimeType(ContentService.MimeType.JSON);
}

function buscarPagos_(days) {
  const query = '(from:bancoestado.cl OR from:bancoestado.com OR "BancoEstado" OR "Banco Estado") newer_than:' + days + 'd -in:spam -in:trash';
  const hilos = GmailApp.search(query, 0, MAX_CORREOS);
  const vistos = {};
  const pagos = [];

  hilos.forEach(function(hilo) {
    hilo.getMessages().forEach(function(msg) {
      const id = msg.getId();
      if (vistos[id]) return;
      vistos[id] = true;

      const subject = msg.getSubject() || '';
      const from = msg.getFrom() || '';
      const date = msg.getDate();
      let body = '';
      try { body = msg.getPlainBody() || ''; } catch (err) {}
      if (!body) {
        try { body = (msg.getBody() || '').replace(/<[^>]+>/g, ' '); } catch (err) {}
      }

      const parsed = parsearPago_(subject, body);
      if (!parsed.amount) return; // correos de marketing / sin monto

      pagos.push({
        id: id,
        date: date.toISOString(),
        subject: subject.slice(0, 140),
        from: from,
        amount: parsed.amount,
        type: parsed.type,
        merchant: parsed.merchant,
        direction: parsed.direction
      });
    });
  });

  pagos.sort(function(a, b) { return b.date.localeCompare(a.date); });
  return pagos;
}

function parsearPago_(subject, body) {
  const clean = String(body || '').replace(/\r/g, '\n').replace(/\u00a0/g, ' ');
  const lines = clean.split('\n')
    .map(function(l) { return l.replace(/\s+/g, ' ').trim(); })
    .filter(Boolean);

  // montos tipo "$12.345", "CLP 12345", "12345 CLP" o "Monto: 12.345"
  const symbolRe = /(?:\$\s*|CLP\s*)([0-9]{1,3}(?:\.[0-9]{3})+|[0-9]{3,})(?:,[0-9]{1,2})?/;
  const suffixRe = /([0-9]{1,3}(?:\.[0-9]{3})+|[0-9]{3,})(?:,[0-9]{1,2})?\s*(?:CLP|pesos)/i;
  const plainRe = /([0-9]{1,3}(?:\.[0-9]{3})+|[0-9]{3,})(?:,[0-9]{1,2})?/;
  const kwRe = /monto|total|valor|importe|pagad|pago|transfer|compra|cargo|consumo|debit|abono/;
  let best = null;

  function consider(val, score) {
    if (!val || val < 500) return;
    if (!best || score > best.score || (score === best.score && val > best.val)) {
      best = {val: val, score: score};
    }
  }

  lines.forEach(function(line, idx) {
    const low = line.toLowerCase();
    const prev = (lines[idx - 1] || '').toLowerCase();
    const ctx = prev + ' ' + low;
    const saldoPenalty = /saldo/.test(low) ? -4 : 0;

    let m = line.match(symbolRe) || line.match(suffixRe);
    if (m) {
      const val = Number(m[1].replace(/\./g, ''));
      let score = 3 + saldoPenalty;
      if (/monto|total|valor|importe/.test(ctx)) score += 2;
      if (/disponible|cupo/.test(low)) score -= 2;
      consider(val, score);
      return;
    }

    if (kwRe.test(ctx)) {
      m = line.match(plainRe);
      if (m) {
        const val = Number(m[1].replace(/\./g, ''));
        let score = 1 + saldoPenalty;
        if (/monto|total|valor|importe/.test(ctx)) score += 2;
        if (/disponible|cupo|cuota|d[ií]as?|hora/.test(low)) score -= 2;
        consider(val, score);
      }
    }
  });

  let amount = best ? best.val : null;
  if (!amount) {
    const ms = String(subject || '').match(symbolRe) || String(subject || '').match(suffixRe);
    if (ms) {
      const v = Number(ms[1].replace(/\./g, ''));
      if (v >= 500) amount = v;
    }
  }

  const all = (String(subject || '') + '\n' + clean).toLowerCase();

  let type = 'Pago';
  if (/transferencia/.test(all)) type = 'Transferencia';
  else if (/compra|consumo/.test(all)) type = 'Compra';
  else if (/pago|servicio|cuenta/.test(all)) type = 'Pago';

  let direction = 'out';
  if (/(recibiste|has recibido|transferencia recibida|abono en tu cuenta|dep[oó]sito en tu cuenta|te transfirieron)/.test(all)) {
    direction = 'in';
  }

  let merchant = '';
  const linesAll = [String(subject || '')].concat(lines);
  for (let i = 0; i < linesAll.length; i++) {
    const mm = linesAll[i].match(/^(?:beneficiario|destinatario|comercio|para|nombre del comercio|raz[oó]n social|empresa|servicio|descripci[oó]n)\s*:?\s*(.{2,60})$/i);
    if (mm) { merchant = mm[1].trim(); break; }
  }

  return {amount: amount, type: type, merchant: merchant, direction: direction};
}

/** Ejecuta esta función desde el editor para probar qué correos detecta. */
function probar() {
  const r = buscarPagos_(DIAS_POR_DEFECTO);
  Logger.log('Pagos encontrados: ' + r.length);
  Logger.log(JSON.stringify(r, null, 2));
}
