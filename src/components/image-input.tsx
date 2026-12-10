"use client";
import { useRef, useState } from "react";
export function ImageInput({
  name = "imagen",
  initial = "",
}: {
  name?: string;
  initial?: string;
}) {
  const [v, setV] = useState(initial),
    ref = useRef<HTMLInputElement>(null);
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      alert("Selecciona un archivo de imagen.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      alert("La imagen no puede superar 5 MB.");
      return;
    }
    const img = new Image();
    img.src = URL.createObjectURL(f);
    await new Promise((r) => (img.onload = r));
    const scale = Math.min(1, 800 / Math.max(img.width, img.height)),
      c = document.createElement("canvas");
    c.width = img.width * scale;
    c.height = img.height * scale;
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
    setV(c.toDataURL("image/jpeg", 0.7));
  }
  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={v} />
      {v ? (
        <>
          <img
            src={v}
            alt="Vista previa"
            className="h-28 w-full rounded-keda object-cover"
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setV("")}
          >
            Quitar imagen
          </button>
        </>
      ) : (
        <div className="placeholder">🍽️ Sin imagen</div>
      )}
      <label className="btn btn-secondary block cursor-pointer text-center">
        Subir imagen
        <input ref={ref} type="file" accept="image/*" onChange={pick} className="sr-only" />
      </label>
    </div>
  );
}
