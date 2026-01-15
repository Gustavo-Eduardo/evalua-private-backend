import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // ============================================================================
  // 1. SEED CATEGORIA ALIMENTO (Food Categories)
  // ============================================================================
  console.log('📦 Seeding Categorias de Alimento...');

  const bebidas = await prisma.categoriaAlimento.upsert({
    where: { nombre: 'Bebidas' },
    update: {},
    create: {
      nombre: 'Bebidas',
      descripcion: 'Bebidas alcohólicas y no alcohólicas',
      activo: true,
    },
  });

  const lacteos = await prisma.categoriaAlimento.upsert({
    where: { nombre: 'Lácteos' },
    update: {},
    create: {
      nombre: 'Lácteos',
      descripcion: 'Productos lácteos y derivados',
      activo: true,
    },
  });

  console.log(`✅ Created/Updated: ${bebidas.nombre}, ${lacteos.nombre}\n`);

  // ============================================================================
  // 2. SEED TIPO ALIMENTO (Food Types)
  // ============================================================================
  console.log('🍷 Seeding Tipos de Alimento...');

  const vino = await prisma.tipoAlimento.upsert({
    where: { nombre: 'Vino' },
    update: {},
    create: {
      nombre: 'Vino',
      categoriaId: bebidas.id,
      icono: '🍷',
      activo: true,
    },
  });

  const cerveza = await prisma.tipoAlimento.upsert({
    where: { nombre: 'Cerveza' },
    update: {},
    create: {
      nombre: 'Cerveza',
      categoriaId: bebidas.id,
      icono: '🍺',
      activo: true,
    },
  });

  const cafe = await prisma.tipoAlimento.upsert({
    where: { nombre: 'Café' },
    update: {},
    create: {
      nombre: 'Café',
      categoriaId: bebidas.id,
      icono: '☕',
      activo: true,
    },
  });

  const queso = await prisma.tipoAlimento.upsert({
    where: { nombre: 'Queso' },
    update: {},
    create: {
      nombre: 'Queso',
      categoriaId: lacteos.id,
      icono: '🧀',
      activo: true,
    },
  });

  const helado = await prisma.tipoAlimento.upsert({
    where: { nombre: 'Helado' },
    update: {},
    create: {
      nombre: 'Helado',
      categoriaId: lacteos.id,
      icono: '🍦',
      activo: true,
    },
  });

  const yogurt = await prisma.tipoAlimento.upsert({
    where: { nombre: 'Yogurt' },
    update: {},
    create: {
      nombre: 'Yogurt',
      categoriaId: lacteos.id,
      icono: '🥛',
      activo: true,
    },
  });

  console.log(`✅ Created/Updated: ${vino.nombre}, ${cerveza.nombre}, ${cafe.nombre}, ${queso.nombre}, ${helado.nombre}, ${yogurt.nombre}\n`);

  // ============================================================================
  // 3. SEED CATEGORIAS DE EVALUACION (Evaluation Categories)
  // ============================================================================
  console.log('🏷️  Seeding Categorias de Evaluación...');

  const sabor = await prisma.categoriaEvaluacion.create({
    data: {
      nombre: 'Sabor',
      descripcion: 'Características gustativas del producto',
      esPredefinida: true,
      usuarioId: null,
    },
  });

  const aroma = await prisma.categoriaEvaluacion.create({
    data: {
      nombre: 'Aroma',
      descripcion: 'Características olfativas del producto',
      esPredefinida: true,
      usuarioId: null,
    },
  });

  const apariencia = await prisma.categoriaEvaluacion.create({
    data: {
      nombre: 'Apariencia',
      descripcion: 'Características visuales del producto',
      esPredefinida: true,
      usuarioId: null,
    },
  });

  const posgusto = await prisma.categoriaEvaluacion.create({
    data: {
      nombre: 'Posgusto',
      descripcion: 'Sabor residual después de consumir el producto',
      esPredefinida: true,
      usuarioId: null,
    },
  });

  const flavor = await prisma.categoriaEvaluacion.create({
    data: {
      nombre: 'Flavor',
      descripcion: 'Combinación de sabor y aroma en boca',
      esPredefinida: true,
      usuarioId: null,
    },
  });

  console.log(`✅ Created: ${sabor.nombre}, ${aroma.nombre}, ${apariencia.nombre}, ${posgusto.nombre}, ${flavor.nombre}\n`);

  // ============================================================================
  // 4. SEED CUALIDADES (Qualities) for each Category
  // ============================================================================
  console.log('⭐ Seeding Cualidades...');

  // Sabor qualities
  const cualidadesSabor = [
    'Malta',
    'Lúpulos',
    'Amargor',
    'Fermentación',
    'Equilibrio',
    'Dulzura',
    'Acidez',
  ];

  for (const nombre of cualidadesSabor) {
    await prisma.cualidad.create({
      data: {
        nombre,
        categoriaId: sabor.id,
        esPredefinida: true,
        usuarioId: null,
      },
    });
  }
  console.log(`  ✅ Created ${cualidadesSabor.length} qualities for Sabor`);

  // Aroma qualities
  const cualidadesAroma = [
    'Malta',
    'Lúpulos',
    'Fermentación',
    'Láctico',
    'Rancio',
    'Mohoso',
  ];

  for (const nombre of cualidadesAroma) {
    await prisma.cualidad.create({
      data: {
        nombre,
        categoriaId: aroma.id,
        esPredefinida: true,
        usuarioId: null,
      },
    });
  }
  console.log(`  ✅ Created ${cualidadesAroma.length} qualities for Aroma`);

  // Apariencia qualities
  const cualidadesApariencia = [
    'Color',
    'Claridad',
    'Espuma',
    'Uniformidad',
    'Overrun',
  ];

  for (const nombre of cualidadesApariencia) {
    await prisma.cualidad.create({
      data: {
        nombre,
        categoriaId: apariencia.id,
        esPredefinida: true,
        usuarioId: null,
      },
    });
  }
  console.log(`  ✅ Created ${cualidadesApariencia.length} qualities for Apariencia`);

  // Posgusto qualities
  const cualidadesPosgusto = [
    'Persistencia',
    'Limpieza',
    'Equilibrio',
  ];

  for (const nombre of cualidadesPosgusto) {
    await prisma.cualidad.create({
      data: {
        nombre,
        categoriaId: posgusto.id,
        esPredefinida: true,
        usuarioId: null,
      },
    });
  }
  console.log(`  ✅ Created ${cualidadesPosgusto.length} qualities for Posgusto`);

  // Flavor qualities
  const cualidadesFlavor = [
    'Dulzura',
    'Cremosidad',
    'Intensidad del sabor',
    'Equilibrio',
  ];

  for (const nombre of cualidadesFlavor) {
    await prisma.cualidad.create({
      data: {
        nombre,
        categoriaId: flavor.id,
        esPredefinida: true,
        usuarioId: null,
      },
    });
  }
  console.log(`  ✅ Created ${cualidadesFlavor.length} qualities for Flavor\n`);

  // ============================================================================
  // 5. SEED TIPO ALIMENTO - CATEGORIA ASSOCIATIONS (Recommendations)
  // ============================================================================
  console.log('🔗 Seeding TipoAlimento-Categoria associations...');

  // Cerveza recommendations
  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: cerveza.id,
      categoriaId: sabor.id,
      esRecomendada: true,
      orden: 1,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: cerveza.id,
      categoriaId: aroma.id,
      esRecomendada: true,
      orden: 2,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: cerveza.id,
      categoriaId: apariencia.id,
      esRecomendada: true,
      orden: 3,
    },
  });

  console.log(`  ✅ Created recommendations for Cerveza`);

  // Vino recommendations
  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: vino.id,
      categoriaId: sabor.id,
      esRecomendada: true,
      orden: 1,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: vino.id,
      categoriaId: aroma.id,
      esRecomendada: true,
      orden: 2,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: vino.id,
      categoriaId: apariencia.id,
      esRecomendada: true,
      orden: 3,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: vino.id,
      categoriaId: posgusto.id,
      esRecomendada: true,
      orden: 4,
    },
  });

  console.log(`  ✅ Created recommendations for Vino`);

  // Café recommendations
  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: cafe.id,
      categoriaId: sabor.id,
      esRecomendada: true,
      orden: 1,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: cafe.id,
      categoriaId: aroma.id,
      esRecomendada: true,
      orden: 2,
    },
  });

  console.log(`  ✅ Created recommendations for Café`);

  // Queso recommendations
  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: queso.id,
      categoriaId: sabor.id,
      esRecomendada: true,
      orden: 1,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: queso.id,
      categoriaId: aroma.id,
      esRecomendada: true,
      orden: 2,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: queso.id,
      categoriaId: apariencia.id,
      esRecomendada: true,
      orden: 3,
    },
  });

  console.log(`  ✅ Created recommendations for Queso`);

  // Helado recommendations
  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: helado.id,
      categoriaId: flavor.id,
      esRecomendada: true,
      orden: 1,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: helado.id,
      categoriaId: apariencia.id,
      esRecomendada: true,
      orden: 2,
    },
  });

  console.log(`  ✅ Created recommendations for Helado`);

  // Yogurt recommendations
  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: yogurt.id,
      categoriaId: flavor.id,
      esRecomendada: true,
      orden: 1,
    },
  });

  await prisma.tipoAlimentoCategoria.create({
    data: {
      tipoAlimentoId: yogurt.id,
      categoriaId: apariencia.id,
      esRecomendada: true,
      orden: 2,
    },
  });

  console.log(`  ✅ Created recommendations for Yogurt\n`);

  // ============================================================================
  // SUMMARY
  // ============================================================================
  const counts = {
    categoriaAlimento: await prisma.categoriaAlimento.count(),
    tipoAlimento: await prisma.tipoAlimento.count(),
    categoriaEvaluacion: await prisma.categoriaEvaluacion.count(),
    cualidad: await prisma.cualidad.count(),
    tipoAlimentoCategoria: await prisma.tipoAlimentoCategoria.count(),
  };

  console.log('✨ Seed completed successfully!\n');
  console.log('📊 Database Summary:');
  console.log(`   - Categorias de Alimento: ${counts.categoriaAlimento}`);
  console.log(`   - Tipos de Alimento: ${counts.tipoAlimento}`);
  console.log(`   - Categorias de Evaluación: ${counts.categoriaEvaluacion}`);
  console.log(`   - Cualidades: ${counts.cualidad}`);
  console.log(`   - Recomendaciones (TipoAlimento-Categoria): ${counts.tipoAlimentoCategoria}\n`);
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:');
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
