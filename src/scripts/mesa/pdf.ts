// Concepto Fonasa, formato mesa: arma en el teléfono un PDF de una página con
// lo que dice un papel de la mesa. Sin librerías: PDF 1.4 con Helvetica y
// WinAnsi. Siempre lleva la marca "DEMOSTRACIÓN - NO VÁLIDO" y la frase de
// que es un concepto no oficial. Nada se envía a ninguna parte.

type Linea = ['t' | 'n' | 's', string];

const AVISO = 'Concepto no oficial de Dicarch. No tiene relación con Fonasa. Documento de demostración, sin validez.';

const limpio = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/**
 * Lee el papel: título (h2 o h3), filas (dt/dd), tablas, partes de un
 * folleto, notas chicas y lo que trae su propia línea (el timbre).
 */
function leer(papel: Element): Linea[] {
  const L: Linea[] = [];
  const h = papel.querySelector('h2, h3');
  L.push(['t', limpio(h?.textContent) || 'Documento']);
  papel.querySelectorAll('.mz-fila, tr, .mz-triptico section, [data-linea], .mz-mini').forEach((n) => {
    if (n instanceof HTMLElement && n.dataset.linea) {
      L.push(['n', n.dataset.linea]);
    } else if (n.tagName === 'SECTION') {
      L.push(['n', `${limpio(n.querySelector('h3')?.textContent)}: ${limpio(n.querySelector('p')?.textContent)}`]);
    } else if (n.classList.contains('mz-fila')) {
      const dd = n.querySelector<HTMLElement>('dd');
      L.push(['n', `${limpio(n.querySelector('dt')?.textContent)}: ${limpio(dd?.innerText ?? dd?.textContent)}`]);
    } else if (n instanceof HTMLTableRowElement) {
      const celdas = [...n.cells].map((c) => limpio(c.textContent)).join('   |   ');
      L.push([n.parentElement?.tagName === 'THEAD' ? 's' : 'n', celdas]);
    } else {
      L.push(['s', limpio(n.textContent)]);
    }
  });
  return L;
}

// Texto a WinAnsi: lo que no está en Latin-1 queda como "?".
const esc = (s: string) => s.replace(/[\\()]/g, (m) => '\\' + m).replace(/[^\x20-\xff]/g, '?');

function partir(s: string, max: number) {
  const o: string[] = [];
  let a = '';
  for (const w of s.split(' ')) {
    if ((a + ' ' + w).trim().length > max) {
      o.push(a);
      a = w;
    } else a = (a + ' ' + w).trim();
  }
  if (a) o.push(a);
  return o;
}

/** Bytes del PDF (separado para poder probarlo). */
export function armarPdf(lineas: Linea[]): Uint8Array {
  let c = 'q 0.94 0.86 0.86 rg BT /F2 46 Tf 0.82 0.57 -0.57 0.82 120 260 Tm (DEMOSTRACI\xd3N - NO V\xc1LIDO) Tj ET Q\n';
  c += `0.55 0.15 0.15 rg BT /F2 9 Tf 50 810 Td (${esc(AVISO)}) Tj ET\n0 0 0 rg\n`;
  let y = 770;
  for (const [k, t] of lineas) {
    const sz = k === 't' ? 16 : k === 's' ? 9 : 11;
    const f = k === 't' ? 'F2' : 'F1';
    const col = k === 's' ? '0.35 0.38 0.44 rg' : '0.1 0.12 0.15 rg';
    for (const ln of partir(t, k === 's' ? 105 : 88)) {
      if (y < 60) break; // una sola página
      c += `${col} BT /${f} ${sz} Tf 50 ${y} Td (${esc(ln)}) Tj ET\n`;
      y -= sz + 7;
    }
    if (k === 't') {
      c += `0.1 0.12 0.15 RG 1 w 50 ${y + 8} m 545 ${y + 8} l S\n`;
      y -= 8;
    }
  }
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Length ${c.length} >>\nstream\n${c}endstream`,
  ];
  let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
  const off: number[] = [];
  objs.forEach((o, i) => {
    off.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xr = out.length;
  out +=
    `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
    off.map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('') +
    `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return bytes;
}

/** Arma el PDF del papel y lo descarga con ese nombre. */
export function pdfDesde(papel: Element, nombre: string) {
  const url = URL.createObjectURL(new Blob([armarPdf(leer(papel))], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  // Sin tildes: algunos navegadores cambian por "download" los nombres con tilde.
  a.download = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '') + '.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
