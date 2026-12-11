// Concepto Fonasa, formato mesa: direcciones de cada lugar y ventanilla.
// Regla 4 de CLAUDE.md: todo bajo /fonasa, sin barra final.
//   /fonasa                                  hall
//   /fonasa/<categoría>/<ventanilla>         ventanillas del hall
//   /fonasa/sala/<rol>                       sala
//   /fonasa/sala/<rol>/<categoría>/<ventanilla>
import { SALAS, type Categoria, type SalaId } from './salas';
import { TRAMITES, type Tramite } from './tramites';

export const urlSala = (id: SalaId) => (id === 'hall' ? '/fonasa' : `/fonasa/sala/${id}`);

export const categoriaDe = (t: Tramite): Categoria => {
  const c = SALAS[t.sala].categorias.find((x) => x.id === t.cat);
  if (!c) throw new Error(`La ventanilla ${t.id} tiene una categoría desconocida: ${t.cat}`);
  return c;
};

export const urlTramite = (t: Tramite) =>
  t.sala === 'hall' ? `/fonasa/${categoriaDe(t).slug}/${t.slug}` : `/fonasa/sala/${t.sala}/${categoriaDe(t).slug}/${t.slug}`;

export const tramitesDe = (cat: string) => TRAMITES.filter((t) => t.cat === cat);

export const tramitePorId = (id: string) => TRAMITES.find((t) => t.id === id);

/** Fase en que se arma cada ventanilla (mientras tanto muestra un papel de muestra). */
export const faseDe = (t: Tramite) =>
  t.folleto ? 5 : t.id === 'totem' ? 4 : ['comprar', 'copia', 'devolucion'].includes(t.id) ? 2 : 3;
