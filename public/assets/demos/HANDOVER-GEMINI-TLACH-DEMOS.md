# Handover para Gemini · Demos de Producto `tlach.ai` (Inmobiliarias)

> **Propósito de este documento:** Entregar contexto completo, guiones, inventario de pantallas, decisiones visuales/técnicas y especificaciones de los dos videos de demo generados para `tlach.ai`, con el fin de recibir crítica creativa y nuevas ideas en otra ventana de Gemini.

---

## 1. Contexto del producto y del deck

- **Producto:** `tlach.ai` (Tu Renta y Tu Renta Pro) — plataforma para inmobiliarias en México que conecta **WhatsApp** (a través de su agente **Tlachito**) con un **panel operativo** para colocar rentas (candidatura, Check, firma digital, entrega) y administrarlas mes a mes (cobros, historial verificado de inquilino y mantenimiento).
- **Entregable donde viven los videos:** Presentación editorial autónoma en un solo archivo HTML (`tlach-demo-inmobiliarias-adelanto.html`, 7 diapositivas en SVG `1280×720`), sin dependencias externas ni conversión a React.
  - **Lámina 3 (`03 / 07` — WhatsApp: cierre):** abre el **Demo 01 · Colocación**.
  - **Lámina 5 (`05 / 07` — WhatsApp: cobros):** abre el **Demo 02 · Administración**.
- **Nota de continuidad:** Las láminas editoriales cuentan el caso del *Depto. 405* ($20,000 MXN/mes), mientras que las 42 capturas reales de producto usadas en los videos corresponden al flujo real de **Ámsterdam 73, Condesa, CDMX ($24,500 MXN/mes)**, operado por **Nido Bienes Raíces** (agente: **Mariana Treviño**, candidata/inquilina: **Daniela Ruiz Calderón**, propietario: **Ricardo Olvera**).

---

## 2. Identidad visual obligatoria

- **Lienzo y proporción:** `1280×720` (16:9).
- **Fondo Serene Horizon:** degradado lineal `#F2E1CF` (0%) → `#F5EBE1` (52%) → `#E1ECF4` (100%).
- **Tipografía:** `Plus Jakarta Sans` (`Jakarta`, embebida en el HTML). Wordmark `tlach.ai` siempre en minúsculas y en negro `#111111`.
- **Paleta:**
  - `#111111` — titulares, wordmark y texto principal.
  - `#1F3A5F` — cifras protagonistas, encabezados de producto, acentos y conectores.
  - `#4A5E6B` — subtítulos y texto secundario.
  - `#8C563C` / `#8D573E` — microetiquetas editoriales.
  - `#DDEAF0` — bloques suaves de saldo / destacados.
  - `#195C51` — acento discreto de WhatsApp y confirmaciones.

---

## 3. Archivos entregables (videos ya renderizados)

Los dos videos están guardados en el proyecto en `public/assets/demos/` (y además embebidos en base64 dentro del HTML autónomo para reproducción instantánea vía `blob:` sin depender de red):

1. **`public/assets/demos/demo-colocacion.mp4`**
   - Duración: **61.27 s (1:01)** · Peso: **4.5 MB**
   - Formato: `1280×720`, 15 fps, H.264 Main Level 3.1 (`yuv420p`, `+faststart`), audio AAC-LC 64 kbps mono 44.1 kHz (`-16 LUFS`).
2. **`public/assets/demos/demo-administracion.mp4`**
   - Duración: **37.60 s (0:37)** · Peso: **2.6 MB**
   - Formato: `1280×720`, 15 fps, H.264 Main Level 3.1 (`yuv420p`, `+faststart`), audio AAC-LC 64 kbps mono 44.1 kHz (`-16 LUFS`).

---

## 4. Diseño de movimiento, ritmo y audio implementado (versión actual v3)

Se aplicaron 5 técnicas inspiradas en demos de referencia (Ramp, Linear, Attio, Stripe, Sierra AI):

1. **Edición de "Hero Moments" (sin relleno):** En lugar de pasar las 42 capturas una por una, se condensó en **5 momentos clave** para Colocación y **3 momentos clave** para Administración.
2. **Pantalla dividida sincronizada (WhatsApp ↔ Panel):** Teléfono iPhone con chat a la izquierda y panel desktop de `tlach.ai` a la derecha, unidos por un pulso conector animado cuando un mensaje dispara un cambio real en el panel (y viceversa).
3. **WhatsApp animado burbuja por burbuja:** Reconstrucción fiel con el avatar oficial de `tlachito` y palomita azul verificada, indicador `escribiendo...` + burbuja `• • •`, entrada con resorte (*spring*), palomitas `✓✓` y botones interactivos con onda de toque (*tap ripple*).
4. **Card Pull-Outs (tarjetas flotantes de métricas):** En cada clímax el fondo se atenúa suavemente y emerge una tarjeta blanca elevada con cifras grandes (`4 / 4 documentos`, `$24,500 · Contrato Firmado 2/2`, `✓ Renta Activa`, `$24,500 · 82/100 ▲ +4 pts`, `Vie 18 dic · 12:30 · Visita Aprobada`).
5. **Audio 100% *Voice-First* + Micro-SFX táctiles:**
   - **Voz:** Hombre mexicano de ~32 años (CDMX), timbre medio cálido (no grave), ritmo conversacional tranquilo (**1.00× sin acelerar nunca**; las escenas y transiciones se ajustaron a la duración real de la voz, ~2.4–3.0 palabras/seg). Generada con `gemini-3.8-flash-lite-tts` (`es-MX`, voz `Puck`).
   - **Micro-SFX sintetizados:** `send` (envío WhatsApp), `pop` (burbuja entrante), `tap` (toque en botón/cursor), `whoosh` (pulso de sincronización) y `chime` suave (confirmación/hito), sobre una cama ambiental mínima (`-30 dB`).

---

## 5. Guiones completos con marcas de tiempo reales

### Demo 01 · Colocación (`demo-colocacion.mp4` · 1:01)

- **00:00 – 00:01** · *Portadilla editorial:* «Del «sí» en WhatsApp a la renta activa · Ámsterdam 73, Condesa · $24,500/mes».
- **00:01 · Alta desde WhatsApp**
  > «Todo empieza donde ya trabajas: en WhatsApp. Mariana le escribe a Tlachito para dar de alta a Daniela en Ámsterdam 73. En segundos se abre la candidatura en el panel y Daniela recibe su enlace para subir documentos.»
  - *Visual:* Split-screen WhatsApp Mariana (`01`) → pulso de sincronización → Panel cambia de `02` (búsqueda abierta) a `03` (Daniela agregada + `Enlace Listo`).
- **00:16 · Check validado sin alertas**
  > «Daniela sube sus cuatro documentos desde su celular. Tlachito los valida y te avisa por WhatsApp que el Check quedó sin alertas, listo para que tú y el propietario decidan.»
  - *Visual:* Chat de Mariana (`07b`) + Panel transiciona de `08a` (4 documentos validados) a `08b` (curva ilustrativa `5.2%`) + **Card Pull-Out** (`CHECK VALIDADO · SIN ALERTAS · 4/4 documentos`).
- **00:27 · Firma digital 2 de 2**
  > «Al seleccionarla, el contrato de $24,500 queda listo. Propietario e inquilina firman desde su teléfono y el avance se refleja al instante.»
  - *Visual:* Dos teléfonos en paralelo: WhatsApp Daniela (`10b`) + Pantalla móvil de firma (`13` con cursor tocando `Firmar` → `14` `Tu firma quedó registrada`) + **Card Pull-Out** lateral (`CONTRATO FIRMADO · 2/2 · $24,500`).
- **00:38 · Entrega agendada por Tlachito**
  > «Firmado el contrato, Tlachito revisa tu calendario y propone tres horarios libres. Tú apruebas con un toque, Daniela elige el jueves a las 11:00, y la entrega queda agendada para los dos.»
  - *Visual:* Checkpoint de Tlachito en panel (`17` → `21`) sincronizado con WhatsApp de Mariana (`17b`, toque en `Enviar opciones`) y luego WhatsApp de Daniela (`18`, toque en `jue 17 dic 11:00` + enlace de calendario).
- **00:52 · Renta activa**
  > «Y así, sin cambiar de herramienta, Ámsterdam 73 pasa a renta activa con todo en orden.»
  - *Visual:* Panel completo `22-colocacion-renta-activa` + **Card Pull-Out** (`✓ RENTA ACTIVA · Ámsterdam 73`) + cierre editorial `tlach.ai`.

### Demo 02 · Administración (`demo-administracion.mp4` · 0:37)

- **00:00 – 00:01** · *Portadilla editorial:* «Cobro, historial y mantenimiento · Ámsterdam 73, Condesa».
- **00:01 · Cartera y recordatorio**
  > «Ya con la renta activa, tu cartera vive en un solo tablero. Antes del vencimiento, Tlachito le recuerda a Daniela por WhatsApp con su enlace de pago directo.»
  - *Visual:* Abre en tablero completo `30` (cartera Nido Bienes Raíces) → desliza a split-screen con `32` (cursor hace clic en `Recordar por WhatsApp`) → pulso hacia WhatsApp de Daniela (`36b` + respuesta «Va, ahorita la pago»).
- **00:11 · Pago, recibo e historial**
  > «Daniela paga los $24,500 en segundos. Los dos reciben su comprobante por WhatsApp y el pago suma directo a su historial como inquilina.»
  - *Visual:* Pasarela móvil (`35` cursor toca `Pagar $24,500` → `36` `Pago recibido`) junto a pantalla de historial (`37`, `82/100 Consistencia alta ▲ +4 pts`) + **Card Pull-Out** (`✓ PAGO VERIFICADO · $24,500 · +4 pts`).
- **00:22 · Mantenimiento con tu visto bueno**
  > «Y si surge una fuga bajo el fregadero, Daniela la reporta en WhatsApp. Tlachito revisa el contrato, coordina horario con tu plomero de confianza y te pide un toque para aprobar la visita. Todo queda registrado.»
  - *Visual:* Split-screen WhatsApp de Daniela (`39`, reporte de fuga + 3 horarios del plomero + toque en `vie 18 dic, 12:30`) → pulso hacia panel Checkpoint (`42` cursor aprueba → `43` `Visita Aprobada`) + **Card Pull-Out** (`✓ VISITA APROBADA · Vie 18 dic · 12:30`) + cierre editorial `tlach.ai`.

---

## 6. Inventario de capturas de pantalla disponibles (42 originales en `public/assets/aistudio/`)

### Capturas usadas directamente como "Hero Assets" (17 + avatar)
- **Colocación (9 + avatar):** `01` (avatar + guion chat), `02`, `03`, `07b` (guion chat), `08a`, `08b`, `10b` (guion chat), `13`, `14`, `17`, `17b` (guion chat), `18` (guion chat), `19` (guion chat), `21`, `22`.
- **Administración (7 + chats):** `30`, `32`, `35`, `36`, `36b` (guion chat), `37`, `39` (guion chat), `40` (contexto), `42`, `43`.

### Capturas disponibles en reserva (no usadas en el corte compacto para evitar relleno)
- **Colocación:** `04-wa-candidato-recibe-postulacion`, `05-candidato-postulacion-ine`, `06-candidato-postulacion-resumen`, `07-candidato-documentos-enviados`, `08c-colocacion-candidato-historial-seleccionar`, `09-colocacion-seleccionar-confirmacion`, `10-colocacion-firma-1-de-2`, `11-candidato-invitacion`, `12-candidato-invitacion-detalle`, `15-colocacion-firmado-agendar-entrega`, `16-colocacion-inicio-requiere-atencion`, `20-colocacion-inicio-entrega-agendada`.
- **Administración:** `31-admin-cobros`, `33-admin-recordatorio-enviado`, `34-admin-renta-detalle`, `38-inquilino-constancia`, `41-admin-inicio-requiere-atencion-visita`.

---

## 7. Sugerencia de prompt para pegar en otra ventana de Gemini

> «Te comparto el handover completo y los dos videos actuales de demo (`demo-colocacion.mp4` y `demo-administracion.mp4`) para la presentación comercial de **tlach.ai** a inmobiliarias en México.  
> Actúa como director creativo de lanzamientos SaaS/PropTech (estilo Ramp, Linear, Stripe). Revisa los videos, el guion y el inventario de capturas disponibles y dime:  
> 1. Qué momentos pierden fuerza o se sienten genéricos y cómo los elevarías.  
> 2. Qué capturas de reserva (por ejemplo la constancia de historial `38` o el flujo de postulación `05–07`) valdría la pena rescatar o si conviene mantener este corte corto.  
> 3. Cómo mejorar el gancho de los primeros 3 segundos, la narrativa de valor para un director de inmobiliaria, el ritmo visual y el remate hacia los productos financieros de Tu Renta Pro.»
