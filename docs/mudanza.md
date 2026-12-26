# Mudar Swole a https://swole-app.github.io/swole/

Preparada y publicada el 26/12/2026 en la v126. Qué falta: los pasos de Supabase, que los hace Juan (ver `DONDE-QUEDE.md`).

## Qué cambia en el código
- `js/progreso.js`: la dirección escrita en las dos imágenes para compartir (carta y resumen del entreno).
- `sw.js`, `CLAUDE.md`, `LEEME.md`, `PLAN.md`, `docs/checklist-celu.md`: textos.
- `supabase/functions/swole-remind/index.ts`: la dirección de contacto que se manda con los avisos. Los avisos andan igual sin tocarla; se cambia la próxima vez que se suba esa función.
- El resto (instalación, links de invitación y de rutinas, links de los mails) usa la dirección donde está abierta la app y no hay que tocarlo.

## Supabase (Authentication → URL Configuration)
Las dos direcciones pueden andar a la vez: usan la misma base y las mismas cuentas.
1. **Redirect URLs:** agregar `https://swole-app.github.io/swole/**` y **dejar** `https://laburodigital.github.io/swole/**`.
2. **Site URL:** pasar a `https://swole-app.github.io/swole/` cuando la página nueva ya abra bien.
3. **Emails → Templates:** si alguna plantilla tiene escrita la dirección vieja, cambiarla. Las que usan `{{ .ConfirmationURL }}` no se tocan.

Sin el paso 1, el link de "Me olvidé la contraseña" pedido desde la página nueva lleva a la vieja.

## Qué pasa con la gente
El celu trata la dirección nueva como otra app: hay que abrirla, volver a instalarla y entrar otra vez.
- **Con cuenta:** al entrar vuelve todo lo que se sincroniza (entrenos, rutinas, rango, comidas, peso, medidas, amigos).
- **Sin cuenta:** antes de cambiar, crear una cuenta en la vieja, o Perfil → bajar una copia y restaurarla en la nueva.
- **No pasa nunca solo:** fotos de progreso, videos de técnica, el entreno que esté abierto y lo que la foto de comida aprendió. La copia de Perfil tampoco los lleva: hay que guardar las fotos y los videos aparte antes de borrar la app vieja.
- **Avisos:** hay que prenderlos de nuevo en la nueva y apagarlos en la vieja, si no llegan dos veces.

La página vieja se deja prendida: si se apaga, quien no se mudó puede perder lo que tiene solo en el celu. Los links de invitación y de rutinas ya mandados siguen abriendo la vieja.

## Orden del día
1. Supabase, paso 1.
2. `node tools/version.js 126`, `DONDE-QUEDE.md` y `PLAN.md` al día, `npm test`.
3. Unir `mudar-pagina` a `main` de swole-app/swole y etiquetar.
4. Prender GitHub Pages (rama `main`, carpeta raíz) y abrir la página nueva en vista de celular.
5. Supabase, pasos 2 y 3.
6. Juan entra con su cuenta en la nueva y prueba "Me olvidé la contraseña" con su mail.
7. Avisarle a la gente. Aparte, y con su propio OK, un cartel "Swole se mudó" en la vieja.

**Volver atrás:** poner otra vez la Site URL vieja y apagar Pages en swole-app. La vieja nunca dejó de andar.
