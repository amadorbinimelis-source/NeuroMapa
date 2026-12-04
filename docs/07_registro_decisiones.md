# 07 · Registro de decisiones
*(Añade al final los bloques «Actualización del registro de decisiones» que te dé Claude y vuelve a subir este archivo al proyecto.)*

## 2026-11-22
- **Producto:** PWA educativa de razonamiento clínico y diagnóstico diferencial en fisioterapia, centrada en el móvil y en tres idiomas (es, ca, en).
- **Objetivo central:** el motor de localización (hallazgos → localizaciones compatibles explicadas → siguiente test).
- **Enfoque legal:** herramienta educativa, no producto sanitario. Sin funciones para pacientes reales.
- **Coste:** 0 €. Sin cuentas, pagos ni tiendas de apps por ahora.
- **Desarrollo:** todo lo hace la IA (Claude). Amador decide y revisa la clínica.
- **Stack:** React + TypeScript + Vite, PWA, i18next, Zod, Vitest, GitHub y Cloudflare Pages.
- **Realismo:** visor 3D con modelos de Z-Anatomy (CC BY-SA 4.0, con atribución) más esquemas 2D y láminas SVG propias. No se usan imágenes generadas por IA para la anatomía.
- **Modelo de datos:** grafo de entidades con IDs estables. Los efectos de una lesión se calculan, nunca se escriben a mano. Cada dato lleva fuente y estado de revisión.
- **Punto de partida:** el prototipo de archivo único (`08_prototipo_referencia.html`) con 5 nervios, 32 interfases y 32 láminas. Sirve como referencia visual y de contenido, no como base de código.

## 2026-12-04 · Fase 0
- **Ajustes** no es una pestaña: se abre con el icono de engranaje de la cabecera. Las 5 pestañas inferiores quedan para los módulos.
- **Idioma:** por defecto, el del navegador (es, ca o en; si no es ninguno, es). La elección se guarda en el dispositivo.
- **Aviso educativo:** fijo en Ajustes y en una pantalla de primer uso que se acepta una vez.
- **Esquemas Zod:** en la Fase 0 solo existe el esquema común (`I18n` y `meta`). Los de cada entidad se escriben en la Fase 1 (P1.1).
- **Test de idiomas:** un test falla si es, ca y en no tienen exactamente las mismas claves de traducción.
- **Iconos de la app:** provisionales, generados a partir del logotipo del prototipo.

## 2026-12-04 · Publicación
- **Hosting:** Cloudflare **Workers** (recursos estáticos) en lugar de Cloudflare Pages. Gratis, con despliegue automático en cada cambio de `main` desde GitHub (`amadorbinimelis-source/NeuroMapa`).
- **URL de producción:** https://neuromapa.amadorbinimelis.workers.dev
- **Configuración:** comando de compilación `npm run build`; comando de despliegue `npx wrangler deploy`.
- La URL «Preview» de Cloudflare sirve para probar cambios antes de publicarlos; no se instala.
