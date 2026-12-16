import { Glyph } from '@/components/ui/Glyph';
import { isGlyph } from '@/components/ui/glyphs';

/** Each place hair grows or thins shares one icon, because the name says where. */
function toGlyph(id: string) {
  if (isGlyph(id)) return id;
  if (id.startsWith('hair_')) return 'hair_growth';
  return id.startsWith('loss_') ? 'hair_loss' : id;
}

export function OptionGlyph({ id, size }: { id: string; size: number }) {
  const glyph = toGlyph(id);
  return isGlyph(glyph) ? <Glyph name={glyph} size={size} /> : null;
}
