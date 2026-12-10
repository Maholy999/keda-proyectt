# KEDA

KEDA conecta negocios de comida de Manta, Ecuador, con personas que buscan productos del día con descuento. Las personas reservan y pagan al retirar en el local; no existen pagos en línea.

## Funcionalidades

- Registro e inicio de sesión propio para clientes y negocios.
- Sesión mediante cookie `httpOnly` firmada; contraseñas cifradas con bcrypt.
- Ofertas con precios, stock, hora límite, descripción e imagen opcional.
- Reserva atómica en PostgreSQL: evita sobreventa cuando dos clientes intentan obtener la última unidad.
- Código único de retiro, cancelación con devolución de stock y marcado de retiro.
- Panel de negocio para crear, editar, pausar/reanudar y eliminar ofertas; además de editar perfil.
- Panel de cliente con búsqueda y filtros por tipo, zona y precio máximo.

## Tecnologías

- Next.js App Router, TypeScript y Tailwind CSS.
- Supabase PostgreSQL exclusivamente desde servidor usando `SUPABASE_SERVICE_ROLE_KEY`.
- Render para publicación.

## Variables de entorno

Copia `.env.example` como `.env` y completa:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SESSION_SECRET=
```

`SUPABASE_SERVICE_ROLE_KEY` nunca debe tener prefijo `NEXT_PUBLIC_` ni enviarse al navegador.

## Ejecución local

```bash
npm install
npm run seed
npm run dev
```

Abre `http://localhost:3000`.

## Datos demo

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Negocio | `panaderia@demo.ec` | `Demo1234` |
| Cliente | `cliente_demo` | `Demo1234` |

El seed es idempotente y renueva la hora límite de las ofertas. Antes de ejecutarlo nuevamente, asegúrate de que todas las entradas del arreglo de ofertas incluyan descripción.

## Verificación

```bash
npm run typecheck
npm run lint
npm run build
```

## Publicar en Render

1. Sube este repositorio a GitHub.
2. En Render crea un **Web Service** desde el repositorio.
3. Configura **Build Command**: `npm install && npm run build`.
4. Configura **Start Command**: `npm start`.
5. Añade `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `SESSION_SECRET` como variables de entorno.
6. Publica el servicio y prueba los accesos demo.

También se incluye `render.yaml` como referencia de configuración.
