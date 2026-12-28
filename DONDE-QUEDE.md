# Swole: dónde quedó
Actualizado el 27/12/2026. Si hacés un cambio, actualizá esta hoja en la misma vuelta. Las reglas están en `CLAUDE.md` y el detalle por versión en `PLAN.md`.

## Hoy
- **Publicada:** v130 en https://swole-app.github.io/swole/, desde el repo swole-app/swole (27/12/2026, con el OK de Juan: "Ta pero a partir de ahí no cambiamos nada del código, así sunimos" y "Arreglá el 1RM"). Se muestra como "versión 125"; por dentro sigue la cuenta, porque la etiqueta v125 ya es de otra.
- **Mudanza:** los mails y los links ya llevan a la página nueva (comprobado el 27/12). La vieja, https://laburodigital.github.io/swole/, sigue prendida en la v125 y no se apaga.
- **Muñecos:** los dibujados de siempre en los 154 ejercicios. El robot 3D salió de la app.
- **Copia para probar sin tocar datos reales** (solo la ve Juan): https://claude.ai/artifact/Sv8oZZJsTLKi99UpPuLfW5. Se arma con `tools/pantallas/copia.js`.
- **Código congelado** desde la v130 (pedido de Juan, 27/12): no se toca nada sin que él lo pida.
- **Regla vigente:** nada de funciones nuevas hasta tener 5 testers reales.
- **Sigue** (pedido de Juan, 27/12): mejorar los muñecos y la foto de comida, que es poco precisa: una hamburguesa salió "hamburguesa más pancho" y hay un solo tipo, sin variantes con o sin lechuga, tomate, etc.

## v131, sin publicar (rama `v131-tutorial`)
- **Pedido de Juan (27/12):** "el tutorial es espantoso y ni te aparece al principio, quiero q te aparezca y q esté bueno, animado, entendible, explicando las zonas, q scrolle". Falta su OK a lo que vea. Después el código vuelve a quedar congelado.
- **Por qué no aparecía:** se fijaba una sola vez, 1,6 s después de abrir, y un usuario nuevo a esa altura está en la bienvenida.
- **Ahora** (`js/tour.js`, entero nuevo): 10 pasos que se deslizan; arriba, un celu en miniatura con las pantallas de verdad y datos de ejemplo. Sale una vez, cuando alguien nuevo ya vio su plan y entra a la app (`Tour.toca`; `tourPend` guarda que falta). Cada pantalla se arma recién cuando se usa, para no trabar celus lentos. Pasó revisor y se corrigió: 656 + 1 pruebas, recorrido y casos en Edge y en el motor de Safari sin fallas. Falta probarlo en un iPhone real. Quien ya entrenó lo ve desde Perfil → Ver el tutorial.
- Las pantallas se dibujan cambiando `db` un instante; no guarda nada y vuelve siempre (`tests/v131.test.js`).
- En pantallas anchas, mientras está abierto, la hoja de estilos se comporta como en un celu (`comoCelu`).

## Ramas
- `main`: lo publicado. Etiquetas `v121` a `v130`.
- `munecos-robot`: todo el robot, en pausa. Tiene el robot en 6 ejercicios de la app y, en `taller-robot/`, 13 poses más. Primero hay que ver los Reels de técnica de cada ejercicio. Cómo retomarlo: `taller-robot/LEEME.md`, en esa rama. El maniquí original (`xbot.glb`) está en el repo `swole-3d` y no va en este.

## Volver atrás, si algo no gusta
En `main`: `git revert --no-edit v124..v125` (saca las animaciones), `v123..v125` (deja los colores y vuelve a los niveles de antes) o `v122..v125` (vuelve al look de la v122). Las tres están probadas y no chocan, pero **traen de vuelta el robot en 6 ejercicios**, porque esas versiones lo tenían: si no se quiere, hay que sacarlo otra vez (mirar qué toca el commit "Sale el robot"). Después `node tools/version.js` con el número que sigue, `npm test`, commit y push. El número siempre sube: si no, los celulares se quedan con lo guardado. Los datos de la gente no se pierden.

## Qué trae la v130 (código en vez de link)
- **Por qué:** en iPhone el link del mail abre Safari y no la app instalada. Juan: "Sí, con código" (27/12).
- **Crear cuenta:** si Supabase pide confirmar el mail, aparece la pantalla del código (modo `code` de `loginHTML`, `codeGo` en `js/sync.js`). Con los 6 números entra directo. Si "Confirm email" está apagado, entra sin código, como antes.
- **Me olvidé la contraseña:** código, contraseña nueva dos veces, y recién ahí entra (`newpwGo`).
- **Mandar otro:** uno por minuto. Código mal y código vencido dan el mismo aviso, porque Supabase no los distingue.
- **Si el celu cierra la app al ir al mail,** al volver sigue en el código (`swole.cod`: mail y hora, nunca la contraseña ni el código).
- **Los mails (`supabase/mails/`) llevan el código y ningún link.** Van a Supabase justo después de publicar la v130, no antes: la v129 no tiene dónde escribir el código. El largo en Supabase tiene que ser 6 y el vencimiento, una hora.
- **1RM:** con 1 repetición da el peso levantado (100 × 1 = 100; antes 103,3). Con 2 o más, igual. Una sola cuenta, `rmF` en `js/datos.js`. Lo controla `tests/v130-1rm.test.js`.
- Los links de mails viejos siguen andando (`fromLink`).
- Lo controlan `tests/v130.test.js` y `tools/pantallas/cuenta.js` (recorrido tocando la pantalla).

## Qué trae la v129 (para que la pruebe gente de afuera)
- **Cartel de instalar** (`Inst` e `instHTML` en `js/extras.js`): sale solo la primera vez, encima de la bienvenida, y queda en Perfil. iPhone: pasos con Compartir. Android: botón "Instalar" si Chrome lo permite; si no, pasos. Adentro de Instagram o TikTok: abrir en el navegador o copiar el link. No sale en la compu, ya instalada ni encima de un link. Se anota en `swole.inst`.
- **Sin equipo:** ni banco, ni paralelas, ni cajón (`POOL.bw`). Calistenia elige si tiene paralelas o banco (`POOL.cali`); powerlifting va siempre con barra (`eqDe`).
- **La bienvenida pregunta con qué entrenás.** Antes daba por hecho gimnasio completo.
- **Arreglo:** el que creaba la cuenta en la bienvenida se quedaba sin rutinas armadas (`afterLogin`).
- **Permiso aparte para datos de salud** al crear cuenta, privacidad versión 2 y mail de soporte (`SOPORTE_MAIL`).
- **Permiso guardado** en `db.settings.salud` (versión y fecha). A las cuentas de antes se les pide una vez, con el cartel `legal`.
- **Amigos:** ya no se publica "veces tu peso" (`publicSummary`): con los kilos de una publicación se podía calcular cuánto pesa alguien.
- **Bienvenida a medias:** si se cierra la app, al volver sigue donde faltaba (`onbP`, `onbSigue`).
- Lo controla `tests/v129.test.js`.

## Qué trae la v128 (cambiar contraseña)
- **Perfil → Cuenta → Cambiar contraseña:** actual, nueva y repetir (`passOpen`, modo `chgpw` de `loginHTML`, `passGo` en `js/sync.js`). Primero entra con la actual; si está mal, no cambia nada. El error sale abajo del campo. Supabase cierra la sesión en los otros dispositivos.
- **Ojito** para ver lo escrito en todas las contraseñas (`verPw`): cambia el campo sin redibujar.
- **Arreglado:** una renovación de sesión que volvía tarde podía dejarte conectado después de cerrar sesión (`token()`).
- **Mails:** `supabase/mails/recuperar.html` y `confirmar.html`. No se aplican solos: se pegan en Supabase → Authentication → Emails. El asunto es el `<title>` de cada uno.
- Lo controla `tests/v128.test.js`.

## Qué trae la v127 (cerrar sesión)
- **Cerrar sesión** (`logoutGo`): sube lo que falte (`Sync.flush`), y recién con todo en la nube limpia el celu y vuelve al inicio con el mail puesto (`swole.mail`). Sin conexión o con error no cierra, para no perder nada. Con un entreno en curso, tampoco.
- **Fotos, videos y comidas aprendidas** viven solo en el celu: no se borran. Quedan a nombre de la cuenta (`Aparte`, clave `swole.aparte`) y vuelven cuando esa cuenta entra. Otra cuenta no las ve.
- **Perfil:** la tarjeta Cuenta (Cerrar sesión y, abajo, Eliminar mi cuenta) es lo último (`salirCard`).
- **Versión que se muestra:** Perfil dice "versión 125" a pedido de Juan, por el video (`VERSION_VISTA` en `js/progreso.js`). La interna es la 127 y es la que va en los reportes.
- Lo controla `tests/v127.test.js`.

## Qué trae la v126
- La dirección nueva en las imágenes para compartir.
- **Nombres enteros en las imágenes:** el del entreno pasa a dos renglones o se achica (`titulo2`), y el apodo de la carta, los ejercicios y los músculos se achican hasta entrar (`entraTxt`). Antes se cortaban. Lo controla `tests/v126.test.js`.

## Qué trae la v125 (movimiento)
- **Curvas y tiempos:** todas las animaciones usan las variables `--e-out`, `--e-mov`, `--e-sheet`, `--e-in` y `--e-salto` (`app.css`). Las hojas entran en 0,4 s y salen en 0,22 s. No agregar curvas sueltas: lo controla `tests/v125.test.js`.
- **La barra del entreno:** un disco por ejercicio arriba del entreno (`barraHTML`, `barraPone`, `barraEntreno`). El nodo se conserva entre dibujos.
- **La barra de abajo** ya no se rearma en cada toque (`navPone`).
- **Arreglado:** cerrar una ventana y tocar una pestaña enseguida podía sacar de la app en Safari (`syncLayers` espera al "volver" anterior).
- **El motor (`js/movimiento.js`, `Mov`):** todo pasa por ahí. Las ventanas crecen desde lo tocado y vuelven a eso; las listas se corren cuando algo entra o sale; las pantallas entran en fila; gráficos, aros y barras se trazan cuando llegan a la vista, una vez por visita; con una ventana encima, lo de atrás se aleja; el tema cambia con un círculo desde el botón; Perfil se abre desde la foto; el logo de la carga viaja hasta el encabezado; mientras algo se baja hay un esqueleto (`esqHTML`).
- **Para usarlo:** `data-k` identifica lo que se corre, `data-n` un número que gira, `data-pasa="nombre:número"` lo que pasa de página (mes, día, serie). Ojo: con una ventana abierta `#app` está achicado, así que se mide con `Mov.recta`, no con `getBoundingClientRect`.
- **Por qué en el iPhone se veía menos:** un toque corto no llegaba a hundir el botón, cada toque redibujaba 154 ejercicios (ahora salen por tandas, el mapita de las filas lejanas se dibuja al acercarse y la pantalla de atrás no se rearma al abrir una ventana) y "Reducir movimiento" apagaba todo (ahora deja fundidos y Perfil lo avisa).
- **Sin View Transitions:** en el iPhone instalado rompían la barra (v109). Lo controla `tests/temblor.test.js`.
- **No se anima a propósito:** ±kg, ±repeticiones y el buscador, porque se usan cientos de veces.
- La escena de subida de rango se adelanta con un toque; la pantalla de carga dura 0,7 s.

## Qué trae la v124 (niveles, ejercicios y árbol)
Juan pidió que la información sea correcta. La escala la aprobó él: Élite es el tope y nada se corta antes.
- **Niveles por repeticiones:** 5 flexiones arquero valen más que 100 comunes. Las variantes fáciles suben cada vez menos después de unas 50 repeticiones. Todos los ejercicios con tu peso llegan a Élite dentro del límite, que ahora es 300 repeticiones (antes 200). En `js/datos.js`: `CURVA`, `LARGA`, `TOPE` y `repEf`.
- **Ejemplo (hombre, 75 kg, 25 años):** flexiones 50 = Diamante I, 100 = Diamante III, 200 = Élite; 5 arquero = Campeón I; 1 a un brazo = Campeón II; dominadas 10 = Plata III, 30 = Campeón I, 60 = Élite.
- **Quién baja:** quien tenía el nivel por muchas repeticiones de algo fácil, o por pocas de pistol, L-sit, muscle-up, fondos en anillas o shrimp. Los logros ya ganados quedan.
- **Dominadas supinas:** no tenían tabla propia y 10 daban Bronce I; ahora usan la de las dominadas.
- **Músculos y textos corregidos:** sentadillas (aductores, no isquios), peso muerto, los 4 back lever, L-sit, fondos imposibles, flexión pike, nórdico, Copenhagen y colgarse.
- **Árbol nuevo:** antes eran diez columnas, igual que la lista. Ahora son cuatro árboles (Empuje, Tirón, Core y Piernas) que crecen de abajo hacia arriba y se abren en caminos: de Flexiones salen un brazo, planche y vertical; de Dominadas, muscle-up, un brazo, front lever y back lever. Las ramas se llenan con tu avance, lo hecho tiene hojas y una tarjeta abajo dice qué te falta.
- **La lista** ahora muestra "Te toca ahora", de lo más cerca a lo más lejos, y el resto guardado por rama.
- **11 escalones nuevos** (63 en total), todos ejercicios que Swole ya tenía: colgarse, negativas, plancha, hollow, piernas arriba, rueda, plancha lateral, búlgara, sissy, puente a una pierna y nórdico. La idea de los escalones sale del árbol de WINGS, sin copiar textos ni diseño. No son metas del generador de rutinas (`x:1` en `TREE`).
- **Dónde se toca:** de quién sale cada habilidad, en `PADRES` y `BROTE` (`js/progreso.js`); su lugar en el dibujo, en `ARBOL` (`js/extras.js`).
- **Orden:** la pistol a cajón va antes que la shrimp, y el muscle-up más abajo que la dominada arquero. La seudo plancha va camino a la planche, no después de la de un brazo.
- **Lo que WINGS tiene y Swole no**, porque falta crear el ejercicio con su figura: dragon flag, dominada escapular y al pecho, un brazo asistida, half lay, maltese, vertical a un brazo.
- **Sin confirmar:** los músculos secundarios del face pull. No hay estudio con electrodos del back lever.
- **Visor de los ejercicios (Juan lo probó en el iPhone):** el texto de abajo ya no es una caja con scroll propio; la hoja se mueve entera, primero las claves de cada fase y después las generales y el error común. El botón del agarre pasó a la fila de los controles (tapaba el disco).
- **Ventanas:** entran enteras, sin transparentarse, para que no se vea la de atrás.
- **Dibujos corregidos:** banco Scott, press de pecho y de hombros en máquina, dominadas asistidas, Pallof, rotación externa, sentadilla española, soga, balón medicinal, tríceps sobre la cabeza, fondos en banco, saltos al cajón, curl de muñeca, crunch en polea y gemelos de pie.

## Qué falta para darla por sólida
**Depende de Juan**
1. **Mails.** Recuperar contraseña anda por el Gmail de Swole (27/12). Falta pegar las plantillas nuevas de `supabase/mails/` en Supabase. "Confirm email" está apagado: conviene dejarlo así mientras se prueba, porque el tope de mails por hora trabaría el registro si entra mucha gente junta.
2. **Textos legales.** Leer y aprobar `info/terminos.html` e `info/privacidad.html`. Inscribir la base en la URCDP.
3. **Android real.** Nunca se probó en uno. Con uno prestado, 20 minutos con `docs/checklist-celu.md`. Lo que más interesa: atrás, sin conexión, fluidez y foto de comida.
4. **5 testers reales** de la edad a la que apunta, y anotar qué usan y dónde se traban.
5. **Mirar los reportes.** Quedan en Supabase, tabla `swole_report`, y no avisan solos.

**Se puede hacer sin esperar a nadie, si Juan lo elige**
- Rango más honesto: el puntaje general puede sumar hasta 8 puntos, y pocos ejercicios se comparan con tablas reales de gente que entrena. Falta decirlo en la app o ajustarlo.
- Detalles vistos al revisar la v125: el resumen dice "1 minutos" y "1 series"; el aviso "Quitaste…" tapa unos segundos el descanso si justo está corriendo.
- Botones chicos: en la lista de ejercicios, el "+" mide 40×28.
- Texto con el color del rango (Oro, Platino, Diamante, Élite): se lee poco, entre 2 y 3 de contraste.
- Lo que ve un menor en Amigos y en Nutrición: comentarios y calorías.
- Ordenar `app.css`: tiene capas de estilo una encima de otra (Etapa 6 de `PLAN.md`).
- El espacio que ocupa lo guardado en el celu cuando hay años de entrenos.

**Con dominio propio se arreglan juntas:** el mail de recuperar contraseña y compartir dirección con las otras apps (la de jarvis todavía puede borrar lo guardado sin conexión de Swole al actualizarse).

## Versiones anteriores, en corto
- **v123, colores con vida:** cada dato tiene su color (músculos rojo, agua celeste, sueño violeta, creatina rosa, calorías naranja, progreso verde, récords dorado). Solo tres tarjetas llenas. Barra de abajo pegada al borde con `--nb` (`app.css`); en el iPhone que deja una franja (`ios-corto`), la franja toma el color de lo que toca (`colorBorde()`, en `js/extras.js`).
- **v122, look nuevo:** colores planos, durazno solo en el botón principal, Manrope y una palabra en cursiva por título. Los colores están una vez por tema arriba de `app.css`; la capa del look va al final. Se quedan con brillo el logo, las medallas, la carta y la subida de rango.
- **v121, robot 3D en 6 ejercicios:** salió en la v125.
- **v120, revisión externa** (https://claude.ai/artifact/FA3AoXhkyTjddpRw3h25Ki): Inicio y Entrenar más simples, "Reportar un problema", y el service worker borra solo lo de Swole. Se fueron Spotify, el selector de color y el código VIP del celu.

## Sin verificar
- iPhone y Android reales: la v125 publicada se probó en esta compu con el motor de Safari y con Edge, en medidas de celular. Juan probó la copia privada ("quedó hermoso, 10 de 10"), cuando todavía tenía el robot.
- Copias de seguridad de Supabase: con el plan gratis, la exportación desde Perfil es el único respaldo seguro.
