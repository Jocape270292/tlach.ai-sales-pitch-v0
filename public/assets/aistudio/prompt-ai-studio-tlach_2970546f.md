# AI Studio | Edita el demo de tlach.ai sobre el HTML existente

Usa **`tlach-demo-inmobiliarias-adelanto.html`**, adjunto, como código fuente y referencia de diseño. **Edita ese HTML; no hagas una presentación nueva, no migres a React y no devuelvas solo un esquema.** Entrega el HTML completo, autónomo y listo para presentar sin internet. Si falta el archivo base, pídelo en vez de inventar una versión.

## Contexto y alcance

La audiencia es una dueña de inmobiliaria que no conoce tlach.ai y puede cerrar rentas, administrarlas o hacer ambas cosas. **tlach es software para cerrar y administrar rentas. WhatsApp es la entrada; el expediente de tlach es el registro.** El Check aporta evidencia para decidir a quién rentar, el contrato fija lo acordado, la firma deja registro de la versión aceptada y el historial permite confrontar lo pactado con lo que pasó.

Mantén **exactamente siete slides** y la historia de **Ana, Mateo y el departamento 405, de $20,000 MXN al mes**. Conserva las slides **1, 2, 3 y 5**; modifica solo las **4, 6 y 7** y sus notas. Los videos de WhatsApp de Luis van en las slides **3 y 5**. Mantén ambos botones, la carga local de videos, la opción de presentar en vivo, el teclado, el selector, la pantalla completa y las notas. Si todavía no hay MP4, conserva la escena ilustrativa; no inventes pantallas de producción ni digas que ocurrió una transacción.

## Qué editar

### Slide 4 | La historia de una renta completa

Muestra una línea de tiempo clara del mismo 405:

**Firma y entrega → renta de $20,000 al mes → primer cobro → historial de pagos confirmados → opciones de financiamiento que se pueden evaluar.**

El contrato indica lo que se debe cobrar. Mateo reporta un pago parcial de **$7,000**. En la slide 5, una vez confirmado en el entorno de prueba, la ficha muestra **$13,000 pendientes**. No presentes ese pago parcial como el producto **Renta Dividida**. Los créditos de la slide 6 son ejemplos de opciones a solicitar conforme madura la relación, no créditos que el 405 ya recibió.

### Slide 6 | Tu Renta Pro y qué puede solicitar cada parte

En una franja breve, conserva **Tu Renta Pro**, paquete anual por renta: hasta **4 Checks del mismo cierre**, contrato y firma para el candidato elegido, **Tlachito ilimitado** para esa renta, notificaciones automáticas y conciliación de pagos procesados en tlach. **Tu Renta base** conserva ficha e historial. El **1% de la renta efectivamente cobrada** se cobra al inquilino y aplica también con Pro, separado del precio anual.

Debajo, diferencia tres perfiles con montos grandes. Todo usa la renta del 405:

| Quién | Qué puede solicitar | Ejemplo y condición |
|---|---|---|
| **Inquilino** | **Depósito financiado** o **Renta Dividida** | Depósito de hasta una mensualidad: **$20,000 en tres cuotas adicionales** de aproximadamente **$6,667**, antes de comisiones; evaluable al alta con Check aprobado y revisión individual. Renta Dividida: **$20,000 en dos pagos de $10,000**, antes de comisiones; evaluable después de dos cobros confirmados. Son ejemplos separados, no asumir que ambas obligaciones se aprueban juntas. |
| **Propietario** | **Anticipo de Rentas** | De una renta de $20,000, solicita adelantar **$10,000** de su flujo propio elegible. Se puede evaluar tras al menos un mes y el primer cobro verificado. El monto es ilustrativo, no un límite aprobado. |
| **Inmobiliaria** | **Adelanto de Comisiones** | Si pactó una comisión hipotética de **$20,000** con el propietario, ejemplo de **$10,000 a la firma** y **$10,000 a la entrega**. Se acuerda antes de captar candidatos. Si el propietario califica y tiene disponibilidad, puede financiar la primera parte con su propia línea de adelanto de rentas; el saldo se paga a la entrega, sin otro adelanto en este ejemplo. El inquilino no paga esa comisión. |

**Pie visible:** ejemplos en MXN, antes de comisiones de financiamiento. Crédito sujeto a evaluación crediticia, análisis de la renta y disponibilidad. No inventes tasas, cupos aprobados ni fechas de desembolso. La constancia NOM-151 está prevista; el demo no la emite. No prometas aprobación, garantía de renta ni eliminación del aval.

### Slide 7 | Precio, venta y referido

- **Tu Renta Pro anual:** **$4,899 MXN** de contado o **$5,999.99 MXN** en total a plazos. **Check individual:** **$1,499.99 MXN**, acreditable una vez al pasar esa misma operación a Pro.
- **Inmobiliaria que vende Pro:** **10% de Pro cobrado, sin IVA**; ejemplo de contado: **≈$422 MXN**.
- **Otra inmobiliaria, que refirió una propiedad fuera de su cartera:** **25% de Pro efectivamente cobrado**, pagadero al cierre de la renta referida; ejemplo: **≈$1,225 MXN** sobre el precio de contado. En el caso del 405 pueden existir ambos pagos porque son dos inmobiliarias distintas.
- Mantén **Adelanto de Comisiones** como producto distinto. Financia el momento del cobro de una comisión inmobiliaria pactada con el propietario; no es un bono de venta ni el pago por referido. Puedes remitir al ejemplo de la slide 6 para no duplicarlo.
- Cierre: **«¿Probamos con una renta de tu cartera?»**.

## Identidad visual exacta del HTML

**Lienzo:** SVG `1280 × 720`, **16:9**. Reutiliza el fondo **Serene Horizon** y los SVG existentes. Conserva las coordenadas del degradado; no uses un CSS aproximado.

```svg
<linearGradient id="horizon" gradientUnits="userSpaceOnUse"
  x1="-23.58" y1="50.57" x2="1303.58" y2="669.43">
  <stop offset="0%" stop-color="#F2E1CF"/>
  <stop offset="52%" stop-color="#F5EBE1"/>
  <stop offset="100%" stop-color="#E1ECF4"/>
</linearGradient>
<rect width="1280" height="720" fill="url(#horizon)"/>
```

**Tipografía:** Plus Jakarta Sans, embebida como `Jakarta`. Conserva el `@font-face`. Portada **58 px / 820**; títulos **45–46 px / 800–810**; subtítulos **20 px / 560–580**; etiquetas **14–15 px / 800**; notas al pie **13–14 px**. Wordmark `tlach.ai`, negro, arriba a la izquierda. Margen editorial izquierdo **64–66 px**.

| Uso | Color |
|---|---|
| Titulares y texto principal | `#111111` |
| Cifras, encabezados de producto y botones | `#1F3A5F` |
| Subtítulos de demos y texto secundario | `#4A5E6B` |
| Etiquetas terracota | `#8D573E` en demos y cierre; `#8C563C` en las otras slides editoriales |
| Fondo del saldo y del bloque de adelanto | `#DDEAF0` |
| Reglas divisorias | `#B5C1C5` |
| Acento para identificar WhatsApp | `#195C51` |
| Texto en botones azules | `#FFFFFF` |

Mantén la **foto real**, su recorte y su crédito. Usa cifras grandes, reglas delgadas, espacio en blanco y una línea de tiempo; no metas párrafos en el lienzo, otra paleta, tarjetas con degradados ni imágenes generadas. Los matices van en notas. No incluyas datos de inversión, fondeo de la empresa, equity ni cifras internas.

## Antes de devolverlo

- Hay siete slides; **3 y 5** aún cargan los clips desde archivos locales.
- El caso 405 usa **$20,000 / $7,000 / $13,000** sin contradicciones; los ejemplos financieros se distinguen de lo que realmente ocurre en la historia.
- Se distingue quién solicita cada producto, quién paga y cuándo se puede evaluar.
- El texto no se corta a **1280 × 720**. Abre el HTML de forma local: el logo, la foto, la tipografía y los controles deben funcionar sin internet. Devuelve el HTML completo actualizado.
