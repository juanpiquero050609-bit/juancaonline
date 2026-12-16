# JuanCarlitos Online

Tienda online tipo Amazon con **checkout por WhatsApp** (sin tarjetas ni pasarelas de pago).
Pila: Next.js 14 + TypeScript + Tailwind CSS · Prisma ORM · SQLite (local) / PostgreSQL (producción).

---

## Características principales (Fase 1)

- **Catálogo público**: Home con buscador grande, carrusel de ofertas, categorías, ofertas del día, más vendidos, recomendados y vistos recientemente; catálogo con filtros por categoría, marca y precio + paginación.
- **Página de producto**: galería con zoom al pasar el cursor, variantes, precio con descuento, stock, descripción, especificaciones, reseñas y productos relacionados.
- **Carrito persistente** (localStorage) y contador en el header.
- **Checkout invitado**: formulario corto (nombre, teléfono, dirección, notas), **no requiere registro**. Al pulsar “Pedir por WhatsApp”:
  1. Se crea el pedido en la BD con estado `Pendiente de pago` y número visible (#1024, #1025…).
  2. Se abre `https://wa.me/<número>?text=<URL codificado>` con el detalle completo del pedido (número, cliente, teléfono, dirección, productos, total, notas).
  3. Pantalla de confirmación con número de pedido y enlace para abrir WhatsApp de nuevo.
- **Botón flotante de WhatsApp** en todo el sitio y “Preguntar por este producto” en cada producto.
- **SEO**: metadatos dinámicos, JSON-LD Product, `sitemap.xml`, `robots.txt`, todo basado en `SITE_URL`.
- **Páginas legales**: Términos, Privacidad, Devoluciones (plantillas editables).
- **Stock**: se descuenta al crear el pedido (reserva) para evitar sobreventa; al cancelar un pedido desde el admin se devuelve el stock (Fase 2).
- **Seed**: 16 productos, 6 categorías, 5 marcas, 3 banners, cupón, 3 reseñas, pedido de ejemplo y usuarios (admin/editor/cliente).

---

## Variables de entorno

Copia `.env.example` a `.env.local` y edita según tu entorno:

| Variable | Uso | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Base de datos (local: SQLite; prod: PostgreSQL) | `file:./prisma/dev.db` |
| `SITE_URL` | URL pública del sitio (SEO, sitemap, enlaces WhatsApp) | `https://juancarlitos-online.vercel.app` |
| `NEXT_PUBLIC_SITE_URL` | Mismo valor, accesible desde el navegador | igual que `SITE_URL` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Número de la tienda, solo dígitos | `5359705886` |
| `NEXT_PUBLIC_CURRENCY` | Moneda mostrada al cliente | `USD` |
| `NEXTAUTH_URL` / `NEXTAUTH_SECRET` | Autenticación (Fase 2) | — |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Login con Google (Fase 2) | — |
| `CLOUDINARY_*` | Imágenes en la nube para admin (Fase 3) | — |

**Importante:** para cambiar a un dominio propio después, solo cambia `SITE_URL` y `NEXT_PUBLIC_SITE_URL` — no toca el código.

---

## Instalación y ejecución local

```bash
# 1. Crear proyecto (ya está creado en esta carpeta)
cd juancarlitos-online

# 2. Copiar variables de entorno
copy .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local

# 3. Instalar dependencias (genera el cliente de Prisma automáticamente)
npm install

# 4. Crear y poblar la base de datos local (SQLite)
$env:DATABASE_URL = "file:./prisma/dev.db"
npx prisma db push
npx prisma db seed

# 5. Ejecutar en modo desarrollo
npm run dev

# Abre http://localhost:3000 (o el puerto que indique Next si 3000 está ocupado)
```

Usuarios de prueba del seed:
- Admin: `admin@juancarlitos.online` / `Admin1234!`
- Editor: `editor@juancarlitos.online` / `Admin1234!`
- Cliente: `cliente@demo.test` / `Cliente1234!`

---

## Despliegue en Vercel (frontend) + base de datos en la nube

### 1. Base de datos (PostgreSQL)
Crea una base de datos en **Supabase**, **Railway** o **Render** y copia su cadena de conexión:
`postgresql://usuario:password@host:5432/nombre_db?sslmode=require`

### 2. Subir el código a GitHub
```bash
git init
git add .
git commit -m "Versión inicial JuanCarlitos Online"
# Sube a tu repositorio de GitHub
```

### 3. Conectar a Vercel
1. Entra en https://vercel.com y selecciona “Add New → Project”.
2. Importa el repositorio de `juancarlitos-online`.
3. Preset: **Next.js**. Build command: `npm run build`, Output: `.next` (predeterminado).
4. En **Settings → Environment Variables** añade **todas** las variables de `.env.example`, sustituyendo:
   - `DATABASE_URL` → cadena de PostgreSQL de la nube.
   - `SITE_URL` → `https://TU-SUBDOMINIO.vercel.app` (Vercel te asigna el subdominio gratuito).
   - `NEXT_PUBLIC_SITE_URL` → mismo valor.
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` → `5359705886` (o el tuyo).
   - `NEXTAUTH_SECRET` → genera uno con `openssl rand -base64 32`.
   - Las demás puedes dejarlas vacías por ahora (Fases 2 y 3).
5. **Importante:** en `prisma/schema.prisma`, el provider está en `sqlite`. Para producción cámbialo a `postgresql` y vuelve a hacer build:
   ```
   provider = "postgresql"
   ```
6. Despliega. En el panel de Vercel, en el proyecto, ejecuta en la consola de despliegue o localmente con la `DATABASE_URL` de producción:
   ```
   npx prisma db push
   npx prisma db seed
   ```

Tu tienda estará publicada en `https://juancarlitos-online.vercel.app` (subdominio gratuito de Vercel).

---

## Cuando compres tu propio dominio

1. **Compra el dominio** (ej. `juancarlitostienda.com`) en tu registrador favorito.
2. **En Vercel**: Project Settings → Domains → Add → escribe tu dominio y sigue la verificación.
3. **Registros DNS** (en tu registrador o proveedor de DNS):
   - **Apex domain** (`juancarlitostienda.com`): registros A apuntando a las IPs de Vercel (76.76.21.21 y 76.76.21.199).
   - **www** (`www.juancarlitostienda.com`): registro CNAME → `cname.vercel-dns.com`.
   - Si usas solo subdominio (`tienda.juancarlitostienda.com`): CNAME → `cname.vercel-dns.com`.
4. **SSL**: Vercel genera el certificado automáticamente (HTTPS).
5. **Actualiza `SITE_URL` y `NEXT_PUBLIC_SITE_URL`** en Variables de Entorno de Vercel a `https://www.juancarlitostienda.com` (o tu dominio) y vuelve a desplegar. **No toques el código.**

---

## Estructura del proyecto

```
src/
  app/
    layout.tsx              Raíz con CartProvider, header, footer, WhatsApp flotante
    page.tsx                Home (ofertas, categorías, más vendidos, recomendados, vistos)
    catalogo/page.tsx       Catálogo con filtros y paginación
    producto/[slug]/page.tsx Detalle de producto con SEO JSON-LD
    carrito/page.tsx        Carrito persistente
    checkout/page.tsx       Checkout invitado → pedido en BD + wa.me
    pedido-confirmado/[number]/page.tsx Confirmación con número de pedido
    cuenta/page.tsx         Cuenta de cliente (perfil, historial de pedidos, direcciones)
    terminos/ /privacidad/ /devoluciones/ Páginas legales (plantilla)
    sitemap.ts / robots.ts  SEO dinámico basado en SITE_URL
  api/
    orders/route.ts         Crea pedido, valida precios en servidor, descuenta stock, devuelve wa.me
    products/search/route.ts Autocompletado del buscador
  components/               ProductCard, ProductDetail, Header, Footer, WhatsAppFloat, RatingStars, HeroCarousel...
  context/CartContext.tsx   Carrito en localStorage
  lib/
    prisma.ts               Cliente Prisma (singleton)
    config.ts               SITE_URL, ajustes desde BD / variables de entorno
    utils.ts                formatPrice, slugify, discountPercent
    whatsapp.ts             buildWhatsAppLink, buildOrderMessage (URL codificado)
    products.ts             consultas de productos, catálogo, home
prisma/
  schema.prisma             Modelo de datos (SQLite local / PostgreSQL prod)
  seed.js                   Datos de ejemplo
.env.example                Variables de entorno (no subir .env.local)
```

---

## Fase 2 — Autenticación y panel de administración (incluido)

**Autenticación (NextAuth v4)**
- Credenciales (email/contraseña, contraseñas hasheadas con bcrypt) y Google OAuth (opcional, variables `GOOGLE_*`).
- Sesión JWT de 30 días. Roles: `ADMIN`, `EDITOR`, `CUSTOMER`.
- `/auth/signin`: login de admin/editor/clientes. La compra como invitado sigue disponible (sin registro).
- En local: `NEXTAUTH_URL` debe coincidir con el puerto de desarrollo (ej. `http://localhost:3001` si 3000 está ocupado) y `NEXTAUTH_SECRET` debe ser un valor largo y aleatorio.
- Middleware protege `/admin/*` (solo ADMIN/EDITOR) y `/cuenta/*` (autenticados).

**Panel `/admin`**
- **Dashboard**: KPIs (ventas del mes, pedidos pendientes, clientes registrados, productos activos), gráfico de ventas 7 días, productos más vendidos, pedidos recientes.
- **Pedidos**: listado con filtros (estado, búsqueda), cambio de estado (Pendiente de pago → Pagado → En preparación → Enviado → Entregado / Cancelado), contacto al cliente por WhatsApp, impresión de comprobante, detalle completo.
  - Stock: se reserva al crear el pedido. Al marcar **Cancelado** se devuelve el stock. Al salir de Cancelado se intenta reservar de nuevo.
- **Productos**: CRUD con imágenes (subida a Cloudinary), variantes (talla/color/stock/precio/SKU), precios, ofertas (destacado/más vendido/oferta del día), categorías y marcas.
- **Categorías / Marcas / Cupones / Banners**: CRUD completo.
- **Clientes**: listado de usuarios registrados y su cantidad de pedidos.
- **Reseñas**: moderación (aprobar/ocultar) y eliminación.
- **Ajustes**: edita sin tocar código — número de WhatsApp, moneda, mensaje de bienvenida, instrucciones de pago, costo de envío. Se reflejan en el sitio y mensajes de WhatsApp.
- **Reportes**: exportación de pedidos a CSV (`/api/admin/reports`).

**Usuarios de prueba del seed**
- Admin: `admin@juancarlitos.online` / `Admin1234!`
- Editor: `editor@juancarlitos.online` / `Admin1234!`
- Cliente: `cliente@demo.test` / `Cliente1234!`

---

## Fase 3 — Imágenes en la nube y lista de deseos (incluido)

**Cloudinary**
- Las imágenes de productos en el panel de admin se suben a Cloudinary (`/api/upload`, protegido para ADMIN/EDITOR). Se requieren las variables `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET`.
- Al editar un producto, puedes seleccionar archivos desde tu equipo; se suben automáticamente y se guardan las URLs seguras en la BD.

**Wishlist / Lista de deseos**
- Botón corazón en tarjetas de producto y en la página de producto.
- Página `/deseos` con los productos guardados y opción de quitarlos.
- Usuarios autenticados: se guarda en BD (`/api/wishlist`). Invitados: se guarda en `localStorage`.
- Se sincroniza al iniciar sesión.

---

## Próximas fases (pendientes)

- Pagos vía WhatsApp coordinados manualmente (ya es el flujo actual: el cliente paga por transferencia/efectivo y el admin marca "Pagado").
- Notificaciones por WhatsApp/email al cambiar estados.
- Wishlist persistente compartida entre dispositivos (ya parcial: BD para usuarios logueados).
- Filtros avanzados y scroll infinito.
