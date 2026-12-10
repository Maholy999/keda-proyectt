"use client";
import { useActionState, useState } from "react";
import {
  loginBusiness,
  loginCustomer,
  loginDemoBusiness,
  loginDemoCustomer,
  registerBusiness,
  registerCustomer,
  type AuthState,
} from "@/app/actions/auth";
type AuthAction = (state: AuthState, form: FormData) => Promise<AuthState>;
function Form({
  action,
  business,
  register,
}: {
  action: AuthAction;
  business: boolean;
  register: boolean;
}) {
  const [state, submit, pending] = useActionState<AuthState, FormData>(
    action,
    {},
  );
  return (
    <form action={submit} className="space-y-3">
      {register && (
        <input
          className="field"
          name="nombre"
          placeholder={business ? "Nombre del negocio" : "Nombre"}
        />
      )}
      <input
        className="field"
        name={business ? "email" : "usuario"}
        placeholder={business ? "Correo" : "Usuario"}
      />
      <input
        className="field"
        name="password"
        type="password"
        placeholder="Contraseña"
      />
      {business && register && (
        <>
          <select className="field" name="tipo">
            <option value="">Tipo</option>
            <option value="panaderia">Panadería</option>
            <option value="cevicheria">Cevichería</option>
            <option value="fruteria">Frutería</option>
            <option value="cafeteria">Cafetería</option>
            <option value="restaurante">Restaurante</option>
            <option value="otro">Otro</option>
          </select>
          <input className="field" name="zona" placeholder="Zona" />
        </>
      )}{" "}
      {state.error && <p className="text-danger">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary w-full">
        {pending ? "Cargando…" : register ? "Crear cuenta" : "Iniciar sesión"}
      </button>
    </form>
  );
}
export default function Home() {
  const [business, setBusiness] = useState(true),
    [register, setRegister] = useState(false);
  const action = register
    ? business
      ? registerBusiness
      : registerCustomer
    : business
      ? loginBusiness
      : loginCustomer;
  return (
    <main className="min-h-screen md:grid md:grid-cols-2">
      <section className="flex min-h-[42vh] flex-col justify-center bg-green-soft p-8 md:min-h-screen md:p-16">
        <div className="text-7xl">🥕</div>
        <p className="mt-6 text-5xl font-black text-green-deep">KEDA</p>
        <h1 className="mt-5 text-3xl font-black">
          Ofertas de último momento, cerca de ti
        </h1>
        <p className="mt-3 text-lg text-muted">
          Descubre productos con descuento en comercios locales, resérvalos y
          paga al retirar.
        </p>
      </section>
      <section className="flex items-center justify-center p-5">
        <div className="card w-full max-w-md p-6">
          <div className="mb-5 flex gap-2">
            <button
              className="btn btn-secondary flex-1"
              onClick={() => setBusiness(true)}
            >
              Soy negocio
            </button>
            <button
              className="btn btn-secondary flex-1"
              onClick={() => setBusiness(false)}
            >
              Soy cliente
            </button>
          </div>
          <div className="mb-5 flex gap-4">
            <button className="tab" onClick={() => setRegister(false)}>
              Iniciar sesión
            </button>
            <button className="tab" onClick={() => setRegister(true)}>
              Registrarme
            </button>
          </div>
          <Form action={action} business={business} register={register} />
          <form
            action={business ? loginDemoBusiness : loginDemoCustomer}
            className="mt-3"
          >
            <button className="btn btn-secondary w-full">
              Probar como {business ? "negocio" : "cliente"} demo
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
