// Seed de demostración — datos de ejemplo para ver la tienda funcionando.
// Ejecutar: npm run db:push && npm run db:seed
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

async function main() {
  console.log("Limpiando datos previos…");
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  const adminHash = await bcrypt.hash("Admin1234!", 10);
  const customerHash = await bcrypt.hash("Cliente1234!", 10);

  const admin = await prisma.user.create({
    data: { name: "Admin JuanCarlitos", email: "admin@juancarlitos.online", passwordHash: adminHash, role: "ADMIN" },
  });
  await prisma.user.create({
    data: { name: "Editor Demo", email: "editor@juancarlitos.online", passwordHash: adminHash, role: "EDITOR" },
  });
  const customer = await prisma.user.create({
    data: { name: "María Ejemplo", email: "cliente@demo.test", passwordHash: customerHash, role: "CUSTOMER", phone: "5359705886" },
  });
  await prisma.address.create({
    data: { userId: customer.id, label: "Casa", detail: "Calle Ejemplo 123, La Habana", city: "La Habana" },
  });

  // ── Configuración editable desde el admin ──
  await prisma.setting.createMany({
    data: [
      { key: "whatsapp_number", value: "5359705886" },
      { key: "currency", value: "USD" },
      { key: "welcome_message", value: "¡Bienvenido a JuanCarlitos Online! Pide por WhatsApp y paga como prefieras." },
      { key: "payment_instructions", value: "Transferencia bancaria, Zelle o pago en efectivo al recibir. Te enviamos los datos por WhatsApp tras registrar tu pedido." },
      { key: "shipping_cents", value: "0" },
    ],
  });

  const categoriesData = [
    { name: "Electrónica", slug: "electronica", icon: "📱", image: img("photo-1498049794561-7780e7231661"), description: "Audio, celulares, computadoras y más." },
    { name: "Hogar y Cocina", slug: "hogar", icon: "🏠", image: img("photo-1556911220-bff31c812dba"), description: "Todo para tu casa." },
    { name: "Moda", slug: "moda", icon: "👕", image: img("photo-1441986300917-64674bd600d8"), description: "Ropa, calzado y accesorios." },
    { name: "Deportes", slug: "deportes", icon: "⚽", image: img("photo-1461896836934-ffe607ba8211"), description: "Equipamiento deportivo." },
    { name: "Gaming", slug: "gaming", icon: "🎮", image: img("photo-1552820728-b15a04b3eacf"), description: "Consolas, controles y accesorios." },
    { name: "Belleza", slug: "belleza", icon: "✨", image: img("photo-1596462502278-27bfdc403348"), description: "Cuidado personal y fragancias." },
  ];
  const categories = {};
  for (const [i, c] of categoriesData.entries()) {
    categories[c.slug] = await prisma.category.create({ data: { ...c, sortOrder: i } });
  }

  const brandsData = [
    { name: "Samsung", slug: "samsung" },
    { name: "Sony", slug: "sony" },
    { name: "Logitech", slug: "logitech" },
    { name: "Nike", slug: "nike" },
    { name: "Generic", slug: "generic" },
  ];
  const brands = {};
  for (const b of brandsData) brands[b.slug] = await prisma.brand.create({ data: b });

  await prisma.banner.createMany({
    data: [
      {
        title: "Ofertas del día hasta -40%",
        subtitle: "Electrónica seleccionada con entrega rápida. Pide por WhatsApp en 1 minuto.",
        image: img("photo-1607083206968-13611e3d76db"),
        linkUrl: "/catalogo?sort=price-asc",
        ctaLabel: "Ver ofertas",
        sortOrder: 0,
      },
      {
        title: "Nuevo: audio Bluetooth",
        subtitle: "Auriculares y bocinas con hasta 30 h de batería.",
        image: img("photo-1505740420928-5e560c06d30e"),
        linkUrl: "/catalogo?category=electronica",
        ctaLabel: "Explorar audio",
        sortOrder: 1,
      },
      {
        title: "Renueva tu hogar",
        subtitle: "Cocina, iluminación y confort con precios especiales.",
        image: img("photo-1556911220-bff31c812dba"),
        linkUrl: "/catalogo?category=hogar",
        ctaLabel: "Ver hogar",
        sortOrder: 2,
      },
    ],
  });

  await prisma.coupon.create({ data: { code: "BIENVENIDA10", percentOff: 10, active: true } });

  const products = [
    {
      name: "Auriculares Bluetooth NoiseMax Pro",
      slug: "auriculares-bluetooth-noisemax-pro",
      category: "electronica", brand: "sony", priceCents: 4900, compareAtCents: 7900, stock: 42, soldCount: 320,
      dealOfDay: true, bestSeller: true, featured: true, rating: 4.8, reviewCount: 124,
      shortDesc: "Cancelación de ruido, 30 h de batería y sonido Hi-Fi.",
      description: "Auriculares inalámbricos over-ear con cancelación activa de ruido, Bluetooth 5.3, micrófono integrado y hasta 30 horas de batería. Incluye estuche rígido y cable USB-C.",
      specs: JSON.stringify({ Conectividad: "Bluetooth 5.3", Batería: "30 horas", Peso: "250 g", Garantía: "6 meses" }),
      images: [img("photo-1505740420928-5e560c06d30e"), img("photo-1583394838336-acd977736f90")],
      variants: [
        { label: "Negro", color: "Negro", stock: 25 },
        { label: "Blanco", color: "Blanco", stock: 17 },
      ],
    },
    {
      name: "Audífonos inalámbricos AirBuds Mini",
      slug: "audifonos-airbuds-mini",
      category: "electronica", brand: "generic", priceCents: 2500, compareAtCents: 3999, stock: 80, soldCount: 540,
      dealOfDay: true, bestSeller: true, featured: false, rating: 4.5, reviewCount: 210,
      shortDesc: "Pequeños, cómodos y con estuche de carga rápida.",
      description: "Audífonos intraaurales con Bluetooth 5.2, resistencia IPX5 y estuche con carga rápida USB-C (hasta 24 h totales).",
      specs: JSON.stringify({ Conectividad: "Bluetooth 5.2", Resistencia: "IPX5", Batería: "24 h con estuche" }),
      images: [img("photo-1590658268037-6bf12165a8df")],
      variants: [
        { label: "Negro", color: "Negro", stock: 40 },
        { label: "Blanco", color: "Blanco", stock: 40 },
      ],
    },
    {
      name: "Smartwatch Fit Series 5",
      slug: "smartwatch-fit-series-5",
      category: "electronica", brand: "samsung", priceCents: 8900, compareAtCents: 12900, stock: 30, soldCount: 180,
      dealOfDay: true, bestSeller: false, featured: true, rating: 4.6, reviewCount: 89,
      shortDesc: "Pantalla AMOLED, GPS y monitoreo de salud 24/7.",
      description: "Reloj inteligente con pantalla AMOLED de 1.4\", GPS integrado, sensor de ritmo cardíaco y sueño, y batería de hasta 10 días.",
      specs: JSON.stringify({ Pantalla: '1.4" AMOLED', Batería: "10 días", Resistencia: "5 ATM" }),
      images: [img("photo-1546868871-7041f2a55e12"), img("photo-1523275335684-37898b6baf30")],
      variants: [
        { label: "Negro · 44mm", color: "Negro", size: "44mm", stock: 18 },
        { label: "Plata · 40mm", color: "Plata", size: "40mm", stock: 12 },
      ],
    },
    {
      name: "Teléfono Galaxy A35 (128 GB)",
      slug: "galaxy-a35-128gb",
      category: "electronica", brand: "samsung", priceCents: 29900, compareAtCents: 37900, stock: 15, soldCount: 95,
      dealOfDay: false, bestSeller: true, featured: true, rating: 4.7, reviewCount: 67,
      shortDesc: "Pantalla 120 Hz, cámara de 50 MP y batería de 5000 mAh.",
      description: "Smartphone con pantalla Super AMOLED 120 Hz, cámara principal de 50 MP con OIS, 128 GB de almacenamiento y carga rápida de 25 W.",
      specs: JSON.stringify({ Pantalla: '6.6" AMOLED 120Hz', RAM: "8 GB", Almacenamiento: "128 GB", Batería: "5000 mAh" }),
      images: [img("photo-1511707171634-5f897ff02aa9")],
      variants: [
        { label: "Azul · 128GB", color: "Azul", stock: 15 },
      ],
    },
    {
      name: "Laptop UltraBook 14\" Ryzen 7",
      slug: "laptop-ultrabook-14-ryzen7",
      category: "electronica", brand: "generic", priceCents: 64900, compareAtCents: 79900, stock: 8, soldCount: 40,
      dealOfDay: false, bestSeller: false, featured: true, rating: 4.9, reviewCount: 33,
      shortDesc: "16 GB RAM, SSD 512 GB y pantalla 2.8K en cuerpo de aluminio.",
      description: "Laptop ultradelgada de 14\" con procesador Ryzen 7, 16 GB de RAM, SSD NVMe de 512 GB y pantalla 2.8K. Ideal para trabajo y estudio.",
      specs: JSON.stringify({ Procesador: "Ryzen 7", RAM: "16 GB", SSD: "512 GB", Pantalla: '14" 2.8K' }),
      images: [img("photo-1496181133206-80ce9b88a853")],
      variants: [{ label: "Plata · 16GB/512GB", color: "Plata", stock: 8 }],
    },
    {
      name: "Teclado mecánico RGB K87",
      slug: "teclado-mecanico-rgb-k87",
      category: "gaming", brand: "logitech", priceCents: 3900, compareAtCents: null, stock: 55, soldCount: 210,
      dealOfDay: true, bestSeller: true, featured: false, rating: 4.6, reviewCount: 98,
      shortDesc: "Switches intercambiables, RGB por tecla y cuerpo de aluminio.",
      description: "Teclado mecánico compacto (87 teclas) con iluminación RGB, switches hot-swap y cable USB-C desmontable.",
      specs: JSON.stringify({ Layout: "87 teclas", Switches: "Hot-swap", Retroiluminación: "RGB" }),
      images: [img("photo-1587829741301-dc798b83add3")],
      variants: [{ label: "Negro", color: "Negro", stock: 55 }],
    },
    {
      name: "Mouse inalámbrico ergonómico M220",
      slug: "mouse-inalambrico-m220",
      category: "gaming", brand: "logitech", priceCents: 1900, compareAtCents: 2900, stock: 120, soldCount: 430,
      dealOfDay: true, bestSeller: true, featured: false, rating: 4.4, reviewCount: 156,
      shortDesc: "Silencioso, 18 meses de batería y receptor USB nano.",
      description: "Mouse inalámbrico con clics silenciosos, sensor óptico de 1000 DPI y batería de hasta 18 meses.",
      specs: JSON.stringify({ DPI: "1000", Batería: "18 meses (AA)", Conexión: "2.4 GHz USB" }),
      images: [img("photo-1527864550417-7fd91fc51a46")],
      variants: [{ label: "Negro", color: "Negro", stock: 70 }, { label: "Blanco", color: "Blanco", stock: 50 }],
    },
    {
      name: "Control inalámbrico Pro para PC/Consola",
      slug: "control-inalambrico-pro",
      category: "gaming", brand: "sony", priceCents: 5900, compareAtCents: 7500, stock: 35, soldCount: 260,
      dealOfDay: false, bestSeller: true, featured: true, rating: 4.7, reviewCount: 142,
      shortDesc: "Vibración háptica, gatillos adaptativos y 12 h de juego.",
      description: "Control inalámbrico con vibración háptica, gatillos adaptativos y batería recargable de 12 horas. Compatible con PC, PlayStation y móviles.",
      specs: JSON.stringify({ Batería: "12 horas", Conexión: "Bluetooth / USB-C" }),
      images: [img("photo-1606144042614-b2417e99c4e3")],
      variants: [{ label: "Blanco", color: "Blanco", stock: 35 }],
    },
    {
      name: "Bocina Bluetooth BoomBox 20W",
      slug: "bocina-bluetooth-boombox-20w",
      category: "electronica", brand: "sony", priceCents: 4500, compareAtCents: 6500, stock: 28, soldCount: 175,
      dealOfDay: true, bestSeller: false, featured: true, rating: 4.5, reviewCount: 74,
      shortDesc: "Sonido 20W, resistente al agua IPX7 y 20 h de batería.",
      description: "Bocina portátil de 20 W con bajos reforzados, resistencia al agua IPX7 y hasta 20 horas de reproducción.",
      specs: JSON.stringify({ Potencia: "20W", Resistencia: "IPX7", Batería: "20 horas" }),
      images: [img("photo-1608043152269-423dbba4e7e1")],
      variants: [{ label: "Negro", color: "Negro", stock: 28 }],
    },
    {
      name: "Lámpara de escritorio LED regulable",
      slug: "lampara-escritorio-led",
      category: "hogar", brand: "generic", priceCents: 2200, compareAtCents: 3200, stock: 60, soldCount: 130,
      dealOfDay: false, bestSeller: false, featured: true, rating: 4.3, reviewCount: 41,
      shortDesc: "Brazo flexible, 3 temperaturas de color y puerto USB.",
      description: "Lámpara LED con brazo articulado, regulación de intensidad, 3 temperaturas de color y puerto USB de carga.",
      specs: JSON.stringify({ Temperatura: "3000K–6000K", Alimentación: "USB" }),
      images: [img("photo-1507473885765-e6ed057f782c")],
      variants: [{ label: "Negro", color: "Negro", stock: 60 }],
    },
    {
      name: "Silla de oficina ergonómica",
      slug: "silla-oficina-ergonomica",
      category: "hogar", brand: "generic", priceCents: 12900, compareAtCents: 17900, stock: 12, soldCount: 58,
      dealOfDay: true, bestSeller: false, featured: true, rating: 4.6, reviewCount: 29,
      shortDesc: "Respaldar de malla, soporte lumbar y reposabrazos 3D.",
      description: "Silla ergonómica con respaldo de malla transpirable, apoyo lumbar ajustable, reposabrazos 3D y base metálica reforzada.",
      specs: JSON.stringify({ Material: "Malla / metal", "Peso máx.": "120 kg" }),
      images: [img("photo-1592078615290-033ee584e267")],
      variants: [{ label: "Negro", color: "Negro", stock: 12 }],
    },
    {
      name: "Zapatillas Runner Air Max",
      slug: "zapatillas-runner-air-max",
      category: "moda", brand: "nike", priceCents: 7900, compareAtCents: 11000, stock: 45, soldCount: 300,
      dealOfDay: true, bestSeller: true, featured: true, rating: 4.7, reviewCount: 188,
      shortDesc: "Amortiguación Air, tejido transpirable y suela de goma.",
      description: "Zapatillas de running con unidad Air visible, tejido de ingeniería transpirable y suela de goma de alta tracción.",
      specs: JSON.stringify({ Material: "Textil / goma", Uso: "Running / diario" }),
      images: [img("photo-1542291026-7eec264c27ff")],
      variants: [
        { label: "Rojo · 42", color: "Rojo", size: "42", stock: 15 },
        { label: "Rojo · 43", color: "Rojo", size: "43", stock: 15 },
        { label: "Rojo · 44", color: "Rojo", size: "44", stock: 15 },
      ],
    },
    {
      name: "Camiseta básica de algodón (pack x3)",
      slug: "camiseta-algodon-pack-x3",
      category: "moda", brand: "generic", priceCents: 1800, compareAtCents: null, stock: 200, soldCount: 610,
      dealOfDay: false, bestSeller: true, featured: false, rating: 4.4, reviewCount: 230,
      shortDesc: "Algodón 100%, corte regular y colores básicos.",
      description: "Pack de 3 camisetas de algodón peinado 100% con corte regular. Disponibles en blanco, negro y gris.",
      specs: JSON.stringify({ Material: "100% algodón", Pack: "3 unidades" }),
      images: [img("photo-1521572163474-6864f9cf17ab")],
      variants: [
        { label: "Negro · M", color: "Negro", size: "M", stock: 70 },
        { label: "Blanco · L", color: "Blanco", size: "L", stock: 70 },
        { label: "Gris · XL", color: "Gris", size: "XL", stock: 60 },
      ],
    },
    {
      name: "Mochila urbana antirrobo 20L",
      slug: "mochila-urbana-antirrobo",
      category: "moda", brand: "generic", priceCents: 3400, compareAtCents: 4800, stock: 38, soldCount: 155,
      dealOfDay: false, bestSeller: false, featured: true, rating: 4.5, reviewCount: 52,
      shortDesc: "Puerto USB, cierre oculto y compartimento para laptop 15.6\".",
      description: "Mochila antirrobo de 20 L con puerto USB externo, compartimento acolchado para laptop de 15.6\" y cierres ocultos.",
      specs: JSON.stringify({ Capacidad: "20 L", Laptop: 'hasta 15.6"' }),
      images: [img("photo-1553062407-98eeb64c6a62")],
      variants: [{ label: "Marrón", color: "Marrón", stock: 38 }],
    },
    {
      name: "Perfume Essence No. 9 · 100 ml",
      slug: "perfume-essence-no9",
      category: "belleza", brand: "generic", priceCents: 4200, compareAtCents: 6000, stock: 26, soldCount: 88,
      dealOfDay: true, bestSeller: false, featured: false, rating: 4.6, reviewCount: 37,
      shortDesc: "Notas cítricas y amaderadas, larga duración.",
      description: "Fragancia unisex de 100 ml con salida cítrica, corazón floral y fondo amaderado. Duración aproximada de 8 horas.",
      specs: JSON.stringify({ Volumen: "100 ml", Tipo: "Eau de parfum" }),
      images: [img("photo-1541643600914-78b084683601")],
      variants: [{ label: "100 ml", stock: 26 }],
    },
    {
      name: "Cámara instantánea RetroCam X100",
      slug: "camara-instantanea-retrocam",
      category: "electronica", brand: "sony", priceCents: 9900, compareAtCents: null, stock: 10, soldCount: 22,
      dealOfDay: false, bestSeller: false, featured: true, rating: 4.2, reviewCount: 15,
      shortDesc: "20 MP, video 4K y acabado retro. Incluye correa.",
      description: "Cámara compacta de 20 MP con video 4K, pantalla abatible y diseño retro. Incluye batería, correa y funda blanda.",
      specs: JSON.stringify({ Sensor: "20 MP", Video: "4K", Pantalla: "3\" abatible" }),
      images: [img("photo-1526170375885-4d8ecf77b99f")],
      variants: [{ label: "Plata/Negro", color: "Plata", stock: 10 }],
    },
  ];

  const created = {};
  for (const p of products) {
    const { category, brand, images, variants, ...rest } = p;
    const product = await prisma.product.create({
      data: {
        ...rest,
        categoryId: categories[category].id,
        brandId: brands[brand]?.id ?? null,
        images: { create: images.map((url, i) => ({ url, sortOrder: i, alt: p.name })) },
        variants: { create: variants },
      },
      include: { variants: true },
    });
    created[p.slug] = product;
  }

  // Reseñas de ejemplo
  const reviews = [
    { slug: "auriculares-bluetooth-noisemax-pro", author: "Carlos M.", rating: 5, title: "Excelente sonido", comment: "La cancelación de ruido funciona muy bien y la batería dura días. Recomendado." },
    { slug: "auriculares-bluetooth-noisemax-pro", author: "Ana L.", rating: 4, title: "Muy cómodos", comment: "Cómodos para usar horas. El estuche es de buena calidad." },
    { slug: "zapatillas-runner-air-max", author: "Diego R.", rating: 5, title: "Perfectas para correr", comment: "Amortiguación increíble, no me cansan los pies." },
    { slug: "mouse-inalambrico-m220", author: "Lucía G.", rating: 5, title: "Silencioso de verdad", comment: "Clics suaves y la batería no he tenido que cambiarla en meses." },
    { slug: "camiseta-algodon-pack-x3", author: "Pedro S.", rating: 4, title: "Buena calidad precio", comment: "Algodón suave, tallan bien. Pediré otro pack." },
  ];
  for (const r of reviews) {
    await prisma.review.create({
      data: { productId: created[r.slug].id, author: r.author, rating: r.rating, title: r.title, comment: r.comment, approved: true },
    });
  }

  // Pedido de ejemplo
  const order = await prisma.order.create({
    data: {
      orderNumber: 1024,
      customerName: "Juan Pérez",
      customerPhone: "+535551234567",
      deliveryAddress: "Calle Ejemplo 456, La Habana",
      notes: "Entregar después de las 4 pm.",
      status: "PENDIENTE_PAGO",
      subtotalCents: 5800,
      totalCents: 5800,
      userId: customer.id,
      items: {
        create: [
          { productId: created["auriculares-bluetooth-noisemax-pro"].id, name: "Auriculares Bluetooth NoiseMax Pro", variantLabel: "Negro", unitPriceCents: 2500, quantity: 2 },
          { productId: created["mouse-inalambrico-m220"].id, name: "Mouse inalámbrico ergonómico M220", unitPriceCents: 800, quantity: 1 },
        ],
      },
    },
  });

  console.log(`✅ Seed completo: ${products.length} productos, pedido #${order.orderNumber}, admin=${admin.email}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
