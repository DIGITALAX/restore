const SPECIAL = /[¡¿À-ſ]/;
const COMBINING = /[̀-ͯ]/g;
const CELL = 9;
const LOWER_ROWS = 7;

const ABOVE: Record<string, number[][]> = {
  "́": [
    [4, 5],
    [3, 4],
  ],
  "̀": [
    [1, 2],
    [2, 3],
  ],
  "̂": [
    [2, 3, 4],
    [1, 2, 4, 5],
  ],
  "̃": [
    [1, 2, 3, 5, 6],
    [0, 1, 3, 4, 5],
  ],
  "̈": [
    [1, 2, 4, 5],
    [1, 2, 4, 5],
  ],
};

const BELOW: Record<string, number[][]> = {
  "̧": [
    [3, 4],
    [2, 3],
  ],
};

const DONE = new WeakSet<CanvasRenderingContext2D>();

const bare = (text: string) =>
  text
    .normalize("NFD")
    .replace(COMBINING, "")
    .replace(/¿/g, "?")
    .replace(/¡/g, "!");

export const accented = (ctx: CanvasRenderingContext2D) => {
  if (DONE.has(ctx)) return;
  DONE.add(ctx);
  const write = ctx.fillText.bind(ctx);
  const gauge = ctx.measureText.bind(ctx);
  const ours = (text: string) => ctx.font.includes("Dos") && SPECIAL.test(text);

  ctx.measureText = (text: string) => gauge(ours(text) ? bare(text) : text);

  ctx.fillText = (text: string, x: number, y: number, limit?: number) => {
    if (!ours(text)) {
      if (limit === undefined) write(text, x, y);
      else write(text, x, y, limit);
      return;
    }
    const align = ctx.textAlign;
    const total = gauge(bare(text)).width;
    let at =
      align === "center"
        ? x - total / 2
        : align === "right" || align === "end"
        ? x - total
        : x;
    ctx.textAlign = "left";
    for (const char of text) {
      const parts = char.normalize("NFD");
      const turned = char === "¿" || char === "¡";
      const base = char === "¿" ? "?" : char === "¡" ? "!" : parts[0];
      const above = parts.length > 1 ? ABOVE[parts[1]] : undefined;
      const below = parts.length > 1 ? BELOW[parts[1]] : undefined;
      const size = gauge(above || below || turned ? base : char);
      const step = size.width;
      const unit = step / CELL;
      const dot = Math.max(1, Math.round(unit));
      const bottom = y + size.actualBoundingBoxDescent;
      if (turned) {
        const midX =
          Math.round(
            2 * at + size.actualBoundingBoxRight - size.actualBoundingBoxLeft
          ) / 2;
        const midY =
          Math.round(
            2 * y + size.actualBoundingBoxDescent - size.actualBoundingBoxAscent
          ) / 2;
        ctx.save();
        ctx.translate(midX, midY + Math.round(2 * unit));
        ctx.rotate(Math.PI);
        ctx.translate(-midX, -midY);
        write(base, at, y);
        ctx.restore();
      } else if (above || below) {
        const dotted = base === "i" && !!above;
        const top = dotted
          ? bottom - LOWER_ROWS * unit
          : y - size.actualBoundingBoxAscent;
        if (dotted) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(at - 1, Math.round(top), step + 2, LOWER_ROWS * unit + 2);
          ctx.clip();
          write(base, at, y);
          ctx.restore();
        } else {
          write(base, at, y);
        }
        (above ?? []).forEach((row, index) => {
          row.forEach((col) => {
            ctx.fillRect(
              Math.round(at + col * unit),
              Math.round(top - (3 - index) * unit),
              dot,
              dot
            );
          });
        });
        (below ?? []).forEach((row, index) => {
          row.forEach((col) => {
            ctx.fillRect(
              Math.round(at + col * unit),
              Math.round(bottom + index * unit),
              dot,
              dot
            );
          });
        });
      } else {
        write(char, at, y);
      }
      at += step;
    }
    ctx.textAlign = align;
  };
};
