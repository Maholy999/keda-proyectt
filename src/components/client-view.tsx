"use client";
import { useActionState, useMemo, useState } from "react";
import { cancelReservation, reserveOffer } from "@/app/actions/keda";
import { logout } from "@/app/actions/auth";
type Offer = {
  id: string;
  titulo: string;
  precio_original: number;
  precio_oferta: number;
  cantidad_disponible: number;
  descripcion: string | null;
  imagen: string | null;
  negocios: { nombre: string; tipo: string; zona: string };
};
type Reservation = {
  id: string;
  codigo_retiro: string;
  estado: string;
  ofertas: { titulo: string };
};
type State = { error?: string; code?: string; ok?: string };
export default function ClientView({
  offers,
  reservations,
}: {
  offers: Offer[];
  reservations: Reservation[];
}) {
  const [tab, setTab] = useState("ofertas"),
    [q, setQ] = useState(""),
    [type, setType] = useState(""),
    [zone, setZone] = useState(""),
    [max, setMax] = useState(""),
    [open, setOpen] = useState<Offer | null>(null);
  const list = useMemo(
    () =>
      offers.filter(
        (o) =>
          (o.titulo + o.negocios.nombre)
            .toLowerCase()
            .includes(q.toLowerCase()) &&
          (!type || o.negocios.tipo === type) &&
          (!zone ||
            o.negocios.zona.toLowerCase().includes(zone.toLowerCase())) &&
          (!max || o.precio_oferta <= Number(max)),
      ),
    [offers, q, type, zone, max],
  );
  return (
    <main className="mx-auto max-w-5xl p-4">
      <header className="flex justify-between">
        <h1 className="text-3xl font-black text-green-deep">KEDA</h1>
        <form action={logout}>
          <button className="btn btn-secondary">Salir</button>
        </form>
      </header>
      <nav>
        <button className="tab" onClick={() => setTab("ofertas")}>
          Ofertas
        </button>
        <button className="tab" onClick={() => setTab("reservas")}>
          Mis reservas
        </button>
      </nav>
      {tab === "ofertas" ? (
        <>
          <div className="card my-4 grid gap-2 p-3 md:grid-cols-5">
            <input
              className="field"
              value={q}
              placeholder="Buscar"
              onChange={(e) => setQ(e.target.value)}
            />
            <select
              className="field"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="">Todos los tipos</option>
              <option value="panaderia">Panadería</option>
              <option value="cevicheria">Cevichería</option>
              <option value="fruteria">Frutería</option>
              <option value="cafeteria">Cafetería</option>
              <option value="restaurante">Restaurante</option>
            </select>
            <input
              className="field"
              value={zone}
              placeholder="Zona"
              onChange={(e) => setZone(e.target.value)}
            />
            <input
              className="field"
              value={max}
              type="number"
              placeholder="Precio máximo"
              onChange={(e) => setMax(e.target.value)}
            />
            <button
              className="btn btn-secondary"
              onClick={() => {
                setQ("");
                setType("");
                setZone("");
                setMax("");
              }}
            >
              Limpiar filtros
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((o) => (
              <button
                className="card p-4 text-left"
                key={o.id}
                onClick={() => setOpen(o)}
              >
                <div className="placeholder">{o.imagen ? <img src={o.imagen} alt={o.titulo} className="h-32 w-full rounded-keda object-cover" /> : "🍽️"}</div>
                <b>{o.titulo}</b>
                <p>
                  {o.negocios.nombre} · {o.negocios.zona}
                </p>
                <p>
                  <s>${o.precio_original}</s>{" "}
                  <strong>${o.precio_oferta}</strong>
                </p>
                <p className="line-clamp-2 text-sm text-muted">{o.descripcion}</p>
              </button>
            ))}
          </div>
          {!list.length && (
            <p className="card p-4">No hay ofertas con esos filtros.</p>
          )}
        </>
      ) : (
        <div>
          {reservations.length ? (
            reservations.map((r) => <R key={r.id} r={r} />)
          ) : (
            <p className="card p-4">No tienes reservas.</p>
          )}
        </div>
      )}
      {open && <D offer={open} close={() => setOpen(null)} />}
    </main>
  );
}
function D({ offer, close }: { offer: Offer; close: () => void }) {
  const [s, a, p] = useActionState<State, FormData>(reserveOffer, {});
  return (
    <div className="modal">
      <div className="card p-5">
        <button onClick={close}>✕</button>
        <div className="placeholder">{offer.imagen ? <img src={offer.imagen} alt={offer.titulo} className="h-52 w-full rounded-keda object-cover" /> : "🍽️"}</div>
        <h2>{offer.titulo}</h2>
        <p>{offer.descripcion}</p>
        <form action={a}>
          <input type="hidden" name="oferta" value={offer.id} />
          <input
            className="field"
            name="cantidad"
            type="number"
            min="1"
            max={offer.cantidad_disponible}
            defaultValue="1"
          />
          {s.error && <p className="text-danger">{s.error}</p>}
          {s.code && <p className="chip">Código de retiro: {s.code}</p>}
          <button disabled={p} className="btn btn-primary">
            Reservar
          </button>
        </form>
      </div>
    </div>
  );
}
function R({ r }: { r: Reservation }) {
  const [s, a, p] = useActionState<State, FormData>(cancelReservation, {});
  return (
    <div className="card m-3 p-4">
      <b>{r.ofertas.titulo}</b>
      <p>
        Código: {r.codigo_retiro} · {r.estado}
      </p>
      {r.estado === "pendiente" && (
        <form action={a}>
          <input name="id" type="hidden" value={r.id} />
          <button disabled={p} className="btn btn-secondary">
            Cancelar
          </button>
          {s.error && <p>{s.error}</p>}
        </form>
      )}
    </div>
  );
}
