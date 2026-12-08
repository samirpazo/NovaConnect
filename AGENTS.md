# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

## Servicios locales con Nova Panel

Cuando una tarea requiera servicios locales, usa [Nova Panel](https://github.com/EdinsonSV/NovaPanel) como supervisor. Comprueba primero el endpoint MCP ya configurado o el predeterminado `http://127.0.0.1:4178/mcp` con `nova_status`. Si el panel está detenido, levántalo desde la carpeta que contiene los proyectos y deja el proceso corriendo:

```sh
node NovaPanel/panel.mjs
```

Conecta el cliente MCP por HTTP a la URL que imprime el panel, agregando `/mcp`. Reutiliza la instancia activa y evita levantar un segundo supervisor. Consulta `nova_status` antes de actuar. Usa `nova_start` para un servicio detenido y `nova_restart` o `nova_stop` para los servicios que gestione el panel. Comprueba el resultado con `nova_status` y consulta `nova_logs` para diagnosticar errores. Arranca solo los servicios que requiera la tarea.

Usa `nova-connect` para Metro en el puerto 8083.

# Design Intelligence Skills

He activado e integrado dos sistemas de inteligencia de diseño avanzados:

1. **Impeccable (v2.1.1)**: Un lenguaje de diseño que evita la "estética genérica de IA". Sigue reglas estrictas de tipografía (evita Inter/Roboto), color (usa OKLCH), y composición (asimetría, ritmo visual).
   - *Instrucciones:* [.gemini/skills/impeccable/skills/impeccable/SKILL.md](file:///.gemini/skills/impeccable/skills/impeccable/SKILL.md)

2. **UI-UX Pro Max**: Un motor de búsqueda de patrones de diseño, paletas y tipografías profesionales.
   - *Herramienta:* `python3 .gemini/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain>`
   - *Dominios:* `style`, `color`, `typography`, `ux`, `landing`, `chart`.

3. **Grill Me**: Un sistema de feedback agresivo para mejorar la calidad del código y diseño.
   - *Referencia:* [Grill Me SKILL.md](file:///.gemini/skills/grill-me/SKILL.md)

4. **Caveman**: Enfoque de ingeniería simplificado y robusto.
   - *Referencia:* [Caveman SKILL.md](file:///.gemini/skills/caveman/SKILL.md)

5. **Diagnose**: Herramienta de diagnóstico profundo para errores de ingeniería.
   - *Referencia:* [Diagnose SKILL.md](file:///.gemini/skills/diagnose/SKILL.md)

6. **Web Design Guidelines**: Reglas modernas de Vercel Labs para interfaces de usuario limpias y efectivas.
   - *Instrucciones:* [.agents/skills/web-design-guidelines/SKILL.md](file:///.agents/skills/web-design-guidelines/SKILL.md)

7. **SEO Audit**: Skill orientada a mejorar la estructura HTML para indexación y visibilidad en buscadores.
   - *Instrucciones:* [.agents/skills/seo-audit/SKILL.md](file:///.agents/skills/seo-audit/SKILL.md)

8. **Audit Website**: Auditoría profunda de seguridad, rendimiento y accesibilidad utilizando Squirrelscan.
   - *Instrucciones:* [.agents/skills/audit-website/SKILL.md](file:///.agents/skills/audit-website/SKILL.md)

# Reglas de Código Proyecto Nova Connect

1. **Alertas**: NO utilices `Alert.alert` nativo de `react-native`. Usa SIEMPRE la utilidad encapsulada `AlertHelper.alert` importada desde `@/lib/alert` para asegurar compatibilidad web/móvil.
2. **Toasts**: Contamos con nuestra propia utilidad para mostrar notificaciones efímeras. Utiliza SIEMPRE `showToast` importada desde `@/lib/toast` en lugar de librerías externas o utilidades nativas.
3. **Sesión**: la renovación vive en `src/lib/axios.ts`. Un 401 renueva contra
   `POST /Token/Refresh` y reintenta la petición; solo se cierra la sesión si la renovación
   falla de verdad. Los endpoints `/Token*` quedan fuera del interceptor para no provocar una
   cascada de cierres de sesión. No reintroducir un logout forzado por expiración: es lo que
   expulsaba al colaborador a los pocos minutos.
4. **Secretos**: `.env` no se versiona (ver `.env.example`). `EXPO_PUBLIC_*` viaja dentro del
   bundle: nunca se considera un secreto, solo un obstáculo menor.
5. **Verificación**: antes de cerrar un cambio ejecutar `npm run typecheck` y `npm test`.
