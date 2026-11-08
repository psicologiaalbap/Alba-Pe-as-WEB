# Manual de tu web 🌿

Hola, Alba. Este manual explica cómo funciona tu web, qué falta para publicarla y cómo pedirle cambios a tu Claude. No necesitas saber programar.

---

## 1. Qué tiene tu web

- **Una sola página con scroll**: Inicio → Sobre mí (con pestañas: Formación, Experiencia, Cómo trabajo, Por qué psicología) → Cómo te acompaño → En qué te ayudo → El proceso → El espacio (fotos de la consulta) → Respira (ejercicio de respiración) → Opiniones → Blog → Instagram → Preguntas frecuentes → Contacto.
- **Cuatro idiomas**: catalán (principal), castellano, inglés y francés. El selector está arriba a la derecha y en el menú.
- **Blog** con cuatro artículos de partida en los cuatro idiomas.
- **Formulario de contacto**: los mensajes te llegarán a **psicologia.albap@gmail.com** (se activa en Netlify, paso 3.4).
- **Textos legales**: aviso legal, privacidad y cookies.
- **Sin cookies de seguimiento**: no hace falta el típico banner de cookies.

Brandbook adaptado de tu manual de marca (web y PDF en `brand/Brandbook-Alba-Penas.pdf`): https://claude.ai/artifact/1qWfKvDpEGniKiNQLgKfXZ
Tu manual original está guardado en `brand/Manual-de-marca-Alba-original.pdf`: tu Claude lo usa como referencia.
Maqueta navegable: https://claude.ai/artifact/9owZhiyCxvndxSFsJCBdcV

---

## 2. Lo que falta antes de publicar ✅

| Pendiente | Qué hacer |
|---|---|
| **Tu foto** | Pásala a tu Claude: «Pon esta foto en la sección Sobre mí». |
| **NIF** | Necesario por ley en el aviso legal. Díselo a tu Claude. |
| **Revisar los textos** | Sobre todo «Por qué psicología» (es una propuesta inventada) y los artículos del blog. |
| **Idiomas de las sesiones** | En inglés y en francés pone que haces terapia en catalán y castellano. Confírmalo. |
| **Registro sanitario del centro** | Opcional: si Psicoparlem quiere que aparezca su número de registro. |
| **Dominio** | Cómpralo cuando la web esté lista (paso 3.5). |

---

## 3. Publicar en Netlify (gratis), paso a paso

### 3.1 Crear las cuentas
1. **GitHub** (donde se guarda el código): el repositorio es `albaacedo/alba-pe-as-web`. Alba Acedo te invita como colaboradora en *Settings → Collaborators → Add people*.
2. **Netlify**: entra en https://app.netlify.com y regístrate con **«Sign up with GitHub»**.

### 3.2 Conectar la web
1. En Netlify: **Add new site → Import an existing project → GitHub**.
2. Elige `alba-pe-as-web`.
3. Netlify lee la configuración sola (archivo `netlify.toml`): *Build command* `npm run build`, *Publish directory* `dist`. Pulsa **Deploy**.
4. En uno o dos minutos tendrás una dirección del tipo `algo-random.netlify.app`. Puedes cambiarla en *Site configuration → Change site name* (por ejemplo, `albapenaspsicologia.netlify.app`).

### 3.3 Activar el formulario
1. *Site configuration → Forms → Enable form detection*.
2. Vuelve a publicar: *Deploys → Trigger deploy → Deploy site*.
3. Aparecerá el formulario **«contacte»**.

### 3.4 Recibir los mensajes en tu correo
1. *Site configuration → Notifications → Emails and webhooks → Form submission notifications → Add notification → Email notification*.
2. Correo: **psicologia.albap@gmail.com**. Formulario: `contacte`. Guarda.
3. Haz una prueba desde la web. La primera vez, mira también la carpeta de spam y marca el correo como «No es spam».

> El plan gratuito incluye 100 mensajes al mes, más que suficiente. Los mensajes también quedan guardados en *Forms*.

### 3.5 Poner tu dominio
1. Compra el dominio (por ejemplo, `albapenaspsicologia.com`) en Netlify (*Domain management → Add a domain → Buy*) o en otro proveedor (DonDominio, IONOS…).
2. *Domain management → Add a domain* y sigue los pasos (si lo compraste fuera, te indicará los DNS que hay que poner).
3. El HTTPS (el candado) se activa solo.
4. Dile a tu Claude: «Cambia la URL de la web a https://www.TUDOMINIO.com» (sirve para el SEO).

### 3.6 Después de publicar
- Da de alta la web en **Google Search Console** (https://search.google.com/search-console) y envía `https://TUDOMINIO/sitemap.xml`.
- Crea o actualiza tu **Perfil de Empresa de Google**, con la web y sin dirección pública si lo prefieres (área de servicio: Gavà y online).
- Pon el enlace en la bio de Instagram.

---

## 4. Trabajar con tu Claude

Tu Claude puede cambiar textos, fotos y colores y escribir artículos. **Nada se publica sin que lo reviséis.**

### 4.1 Darle acceso (una sola vez)
1. Entra en https://claude.ai/code y conecta tu cuenta de GitHub.
2. Abre una sesión con el repositorio `albaacedo/alba-pe-as-web`.
3. Tu Claude leerá automáticamente el archivo `CLAUDE.md`, que tiene todas las reglas de la web (4 idiomas, nada de precios, revisar la ortografía, colores y letras de tu manual de marca…).

### 4.2 Cómo funciona la revisión
1. Le pides algo a Claude.
2. Claude lo prepara en una **rama** y abre una **pull request** (una propuesta de cambio).
3. Netlify genera automáticamente una **Deploy Preview**: un enlace a la web con el cambio aplicado.
4. La revisáis. Si está bien, le dices «Fusiona la PR» (o pulsas *Merge* en GitHub).
5. Netlify publica la web actualizada en uno o dos minutos.

### 4.3 Ejemplos de lo que puedes pedirle
- «Escribe un artículo para el blog sobre el duelo en Navidad, en los 4 idiomas. Usa una foto de Unsplash tranquila.»
- «Convierte mi último post de Instagram sobre la autoestima en un artículo del blog.»
- «Cambia la frase del inicio por: …»
- «Añade una pregunta frecuente: ¿Hacéis informes psicológicos?»
- «Pon esta foto mía en la sección Sobre mí.»
- «Pon el logo en blanco en la firma del correo.»
- «Oculta temporalmente el artículo sobre la adolescencia.»

### 4.4 Instagram dentro de la web
Ahora la web muestra una tarjeta con enlace a **@psicologia.albap**. Para que salgan tus publicaciones reales:
1. Crea una cuenta gratuita en https://behold.so y conecta tu Instagram (debe ser cuenta profesional o de creadora).
2. Crea un feed de tipo *Widget* y copia el **Feed ID**.
3. Dile a tu Claude: «Activa el feed de Instagram con el ID XXXXX».
Las publicaciones solo se cargan si la persona pulsa un botón, para cumplir con la normativa de cookies.

---

## 5. Pequeño glosario
- **Repositorio (GitHub)**: la carpeta en la nube donde vive el código de la web.
- **Rama / pull request**: una copia de prueba con cambios que se revisa antes de aplicarla.
- **Deploy**: publicar la web.
- **Deploy Preview**: una versión de prueba con un enlace temporal.

Si algo se rompe, no pasa nada: en Netlify, *Deploys*, puedes volver a cualquier versión anterior con **«Publish deploy»**.
