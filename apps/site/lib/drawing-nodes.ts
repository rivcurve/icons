import type { IconRecord } from "./catalog";
type Point = [number, number];
type Shape = IconRecord["shapes"][number];

// Read the actual absolute SVG commands used by the collection. A new unsupported
// command disables inspection for that drawing instead of guessing at its geometry.
const dimensions: Record<string, number> = { M:2, L:2, H:1, V:1, C:6, S:4, Q:4, T:2, A:7, Z:0 };

function parseDrawing(shapes: Shape[]) {
  const nodes = new Map<string, Point>();
  const handles: [Point, Point][] = [];
  const mark = (point: Point) => nodes.set(point.join(","), point);
  for (const {tag, attrs: a} of shapes) {
    if (tag === "circle" || tag === "ellipse") {
      const x = +a.cx, y = +a.cy, rx = +(a.r ?? a.rx), ry = +(a.r ?? a.ry);
      mark([x-rx,y]); mark([x,y-ry]); mark([x+rx,y]); mark([x,y+ry]);
    } else if (tag === "rect") {
      const x = +(a.x ?? 0), y = +(a.y ?? 0), w = +a.width, h = +a.height;
      const rx = Math.min(w/2, +(a.rx ?? a.ry ?? 0)), ry = Math.min(h/2, +(a.ry ?? a.rx ?? 0));
      for (const dx of [0,1]) for (const dy of [0,1]) {
        mark([x + dx*w + (1-2*dx)*rx, y + dy*h]);
        mark([x + dx*w, y + dy*h + (1-2*dy)*ry]);
      }
    } else if (tag === "path") {
      const tokens = a.d.match(/[a-z]|-?(?:\d*\.)?\d+/gi) ?? [];
      let start: Point = [0,0], position: Point = [0,0];
      let handle: Point | null = null;
      let command = "", previous = "";
      for (let i = 0; i < tokens.length;) {
        if (/^[A-Za-z]$/.test(tokens[i])) command = tokens[i++];
        const n = dimensions[command];
        if (n === undefined || i+n > tokens.length) return null;
        if (!n) {
          position = start;
          handle = null;
          command = previous = "";
          continue;
        }
        const values = tokens.slice(i, i+n).map(Number);
        if (values.some(v => !Number.isFinite(v))) return null;
        i += n;
        const end: Point = command === "H" ? [values[0], position[1]]
          : command === "V" ? [position[0], values[0]] : [values[n-2], values[n-1]];
        const smooth = command === "S" && ["C","S"].includes(previous)
          || command === "T" && ["Q","T"].includes(previous);
        const first: Point = command === "S" || command === "T"
          ? (smooth && handle ? [position[0]*2-handle[0], position[1]*2-handle[1]] : position)
          : [values[0], values[1]];
        if (command === "C" || command === "S") {
          handle = [values[n-4], values[n-3]];
          if (first !== position) handles.push([position, first]);
          handles.push([end,handle]);
        } else if (command === "Q" || command === "T") {
          handle = first;
          if (first !== position) handles.push([position,first]);
          handles.push([end,first]);
        } else handle = null;
        mark(end);
        position = end;
        previous = command;
        if (command === "M") { start = end; command = "L"; }
      }
    } else return null;
  }
  return { nodes: [...nodes.values()], handles };
}

// Catalog artwork arrays are stable. Parse a drawing at most once per page,
// even when previewed, opened in the inspector and revisited at a different size.
const drawingCache = new WeakMap<Shape[], ReturnType<typeof parseDrawing>>();

export function drawingNodes(shapes: Shape[]) {
  const cached = drawingCache.get(shapes);
  if (cached !== undefined) return cached;
  const drawing = parseDrawing(shapes);
  drawingCache.set(shapes, drawing);
  return drawing;
}
