"use client";

import { useActionState } from "react";
import {
  loginBusiness,
  loginCustomer,
  registerBusiness,
  registerCustomer,
} from "@/app/actions/auth";

type State = { error?: string };
type Action = (state: State, formData: FormData) => Promise<State>;
function Form({
  action,
  business = false,
  register = false,
}: {
  action: Action;
  business?: boolean;
  register?: boolean;
}) {
  const [state, submit, pending] = useActionState(action, {} as State);
  return (
    <form
      action={submit}
      className="space-y-2 rounded-xl border border-zinc-200 p-3 text-left"
    >
      {register && (
        <input
          name="nombre"
          required
          placeholder={business ? "Nombre del negocio" : "Nombre"}
          className="w-full rounded border p-2"
        />
      )}
      <input
        name={business ? "email" : "usuario"}
        required
        type={business ? "email" : "text"}
        placeholder={business ? "Correo" : "Usuario"}
        className="w-full rounded border p-2"
      />
      <input
        name="password"
        required
        type="password"
        minLength={6}
        placeholder="Contraseña (mín. 6)"
        className="w-full rounded border p-2"
      />
      {business && register && (
        <>
          <select name="tipo" required className="w-full rounded border p-2">
            <option value="">Tipo de negocio</option>
            <option value="panaderia">Panadería</option>
            <option value="cevicheria">Cevichería</option>
            <option value="fruteria">Frutería</option>
            <option value="cafeteria">Cafetería</option>
            <option value="restaurante">Restaurante</option>
            <option value="otro">Otro</option>
          </select>
          <input
            name="zona"
            required
            placeholder="Zona"
            className="w-full rounded border p-2"
          />
        </>
      )}
      {state.error && (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}
      <button
        disabled={pending}
        className="w-full rounded bg-emerald-700 p-2 font-semibold text-white"
      >
        {register ? "Crear cuenta" : "Iniciar sesión"}
      </button>
    </form>
  );
}
export function LoginPanel() {
  return (
    <section className="w-full max-w-xl space-y-4">
      <h1 className="text-4xl font-bold">KEDA</h1>
      <p>Acceso de prueba</p>
      <h2 className="font-bold">Cliente</h2>
      <Form action={loginCustomer} />
      <Form action={registerCustomer} register />
      <h2 className="font-bold">Negocio</h2>
      <Form action={loginBusiness} business />
      <Form action={registerBusiness} business register />
    </section>
  );
}
