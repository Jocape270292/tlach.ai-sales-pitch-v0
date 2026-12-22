# tlach.ai · Handoff para Google AI Studio
**Base:** demo comercial V24, 22 de diciembre de 2026. Trabaja sobre la versión de `main` asociada a este documento. No reconstruyas la landing ni la presentación desde cero. Mantén la identidad, la UI y las funcionalidades que ya están aprobadas.

## 1. Qué ya existe y qué está pendiente

- El demo está en React + Vite, con Plus Jakarta Sans y la identidad Serene Horizon. Tiene portada, captura de perfil, datos editables, rutas distintas, comparativos, escenarios comerciales y un simulador de WhatsApp. El último ajuste puso los videos como protagonistas y separó el caso editable para evitar que un MP4 de una renta fija contradiga la renta del prospecto.
- El resultado definitivo **no debe tener dos historias**: video y teléfono tienen que contar el mismo proceso, en el mismo punto del tiempo y con la misma renta. La transición al caso personalizado es una solución temporal, no el destino.
- `public/assets/demos/` contiene los MP4 ya renderizados y sus VTT (colocación, cobro, incidencias, planes, financiamientos, alianza comercial). **No son escenas con datos variables.** El VTT de colocación dice Ámsterdam 73 y $24,500; el de alianza todavía menciona precios y condiciones antiguos. No conservar esos datos en los nuevos demos.
- `public/assets/aistudio/` conserva las capturas originales del producto, guion y archivos de referencia. Usarlas para respetar la UI y la cinematografía; evitar incrustar cifras o direcciones de las capturas si crearían contradicciones con el escenario.
- Los HTML históricos y videos anteriores se conservan como respaldo. No borrar ni sobrescribir archivos aprobados. Entregar nuevos assets / escenas con versión propia.

**Prioridad:** que el cliente se vea reflejado en su problema, entienda la solución y vea exactamente qué obtiene. El demo debe sentirse como una historia del producto, no un catálogo.

## 2. Alcance de las rutas

La operación seleccionada gobierna TODO: presentación, teléfono, videos disponibles, preguntas, ejemplos, comparativos y cierre. No usar un solo recorrido indiferenciado.

| Perfil | Secuencia |
|---|---|
| Colocación | Hoy → Colocación → Tu Renta vs Pro → Mercado → Financiamientos → Tu operación |
| Administración | Hoy → Cobrar → Atender → Tu Renta vs Pro → Mercado → Tu operación |
| Ambas | Hoy → Colocación → Cobrar → Atender → Tu Renta vs Pro → Mercado → Financiamientos → Tu operación |

- Mantener portada y preguntas por perfil. No pedir cuántas propiedades administra a quien solo coloca; no pedir cierres a quien solo administra. Mostrar ambas preguntas solo si aplica.
- No mezclar historias de cobro e incidencias en la ruta de solo colocación ni mostrar procesos de colocar candidatos en la ruta de solo administración.
- Los controles del footer deben seguir accesibles: perfil, renta mensual promedio editable, herramientas / resumen y navegación. Sin header de navegación, eyebrows, CTAs redundantes ni botón de objeciones.
- Los demos de **Colocación, Cobrar, Atender, Tu Renta vs Pro, Financiamientos** deben abrir con su escena de producto como protagonista, no esconder el video detrás de una acción secundaria. Hoy puede mostrar el caos en el iPhone; Mercado y Tu operación muestran el comparativo/cálculo dinámico de forma visual. Si se incorpora un recurso audiovisual en estas últimas, no debe reemplazar los datos editables.
- Mantener la separación de los productos de renta de los financiamientos satelitales. El producto Tu Renta Pro no es crédito.

## 3. Lo que debe producir AI Studio

Queremos una experiencia audiovisual reutilizable y sincronizada. **Tú decides la dirección visual y el montaje** basándote en las capturas, el material previo y la identidad de tlach.ai. No imponemos una técnica de animación. El resultado debe funcionar con cualquier valor elegido en el demo, con una única fuente de datos.

Preferencia, si es viable: entregar escenas originales editables (componentes o recursos de producto) con sus datos separados; cuando eso no sea viable, producir clips reutilizables con la UI/acción visual sin texto que dependa de una renta o dirección fija. Los importes, nombres, estados y pasos variables los pone la experiencia React. La voz debe narrar el proceso, no leer cifras ni direcciones fijas; usar la misma voz ya aprobada, un poco más firme y decidida, menos amigable/cálida, sin tono robótico.

No generar un MP4 diferente para cada precio. Un artefacto audiovisual por etapa, reutilizable para todos los casos. Evitar doble teléfono: la escena principal muestra la acción/producto; el iPhone del demo permanece visible al lado, con mensajes del mismo caso y sincronizado. Si la escena ya integra el iPhone de forma dinámica, no duplicarlo con otro teléfono.

### Momentos narrativos (no imponer duración o cámara)
- **Hoy:** empezar en el problema real del perfil. Mensajes, comprobantes, calendario, papeles, incidencias. El caos debe sentirse; no introducir Tlachito antes de resolver.
- **Colocación:** candidato interesado → liga visible justo cuando se menciona → documentos → Check (evidencia y decisión del propietario, no aprobación automática) → contrato → firma de partes + constancia NOM-151 como paso previsto → coordinación y entrega → renta activa. Decir documentos, no “cuatro”. Respetar tiempo de lectura, evitar pausas vacías tras nombre/propiedad y no adelantar audio ni textos.
- **Cobrar:** renta activa → recordatorio por WhatsApp → pago SPEI → acreditación → conciliación → recibo. El importe y el saldo coinciden con lo que muestra el panel. Mostrar alternativa de pago directo sin afirmar conciliación automática si no hay pago registrado.
- **Atender:** inquilino reporta incidencia → revisar contrato/responsabilidad → propuestas y autorización del administrador → visita coordinada. No insinuar que Tlachito decide o contrata sin autorización.
- **Planes:** una misma renta, dos niveles de operación. Tu Renta = expediente y asistencia limitada; Pro = Tlachito ilimitado, notificaciones y conciliación automáticas, y acceso a evaluación de financiamientos. Pro se contrata; no se “desbloquea” por historial ni garantiza crédito. Usar acciones visibles, no leer una ficha técnica.
- **Financiamientos:** opciones alrededor de la renta para cada parte, sujetas a evaluación, disponibilidad, condiciones y momento de elegibilidad. Los valores de ejemplo se calculan en el demo, no en audio/video. No mezclar principal con comisiones. No presentar aprobación automática ni desembolso garantizado.
- **Mercado y cierre:** comparar de manera clara y breve el alcance de las alternativas y de tlach.ai. Los precios de mercado son ejemplos documentados, no una garantía; póliza jurídica y tlach.ai son servicios distintos y compatibles. La póliza no define el producto. Cerrar con los números del prospecto y cómo una renta adicional puede traducirse en sus comisiones y saldo Pro. Evitar duplicaciones de pricing y los beneficios entre etapas.

## 4. Integración: un solo reloj y una sola fuente de verdad

Los siguientes módulos ya existen; extenderlos sin romper los contratos ni introducir un motor comercial paralelo:

- `src/prospect.ts`, `src/components/OperationIntakeView.tsx`, `src/components/ProfileSwitcher.tsx` y `src/components/RentEditor.tsx`: perfil, nombre, cartera, cierres, propiedad/renta y edición durante la demo.
- `src/immersiveEngine.ts`: `ImmersiveState`, `getOperationChapters`, `getProfileVideos`, `buildPersonalizedJourneyBeats`, `buildCobrarInteractiveBeats`, `buildPlanPreviewMessages`, `buildUserOperationSummaryBeat`. `buildVideoSyncedBeats` es histórica: está atada al caso de los MP4 anteriores y no debe ser el origen de datos del nuevo recorrido.
- `src/components/WhatsAppPhone.tsx` y `TodayInbox.tsx`: iPhone realista y comportamiento visual del teléfono. Conservar dispositivo, legibilidad y jerarquía. No rediseñar el teléfono; ajustar puesta en escena, encuadre, zoom y timing.
- `src/components/StageVideoPlayer.tsx`: reproductor con tiempo, pausa y navegación. `ProductVideoStage.tsx` muestra el video existente; `PersonalizedJourney.tsx` y `CobrarInteractiveStage.tsx` funcionan con las cifras del prospecto. Integrar en lugar de enfrentar dos demos independientes.
- `src/deckEconomics.ts` (`quotePro`, `calculateRentalScenario`): única fuente de pricing y cálculos. `OperationEconomicsStage.tsx`, `PlanComparisonStage.tsx`, `ComparisonModal.tsx`, `executiveSummary.ts`: consumidores del mismo dato.

**Contrato de entrega:** cada escena debe reportar sus momentos semánticos y el tiempo real (milisegundos/segundos) en que ocurren. Ejemplo: `candidato_alta`, `enlace_visible`, `documentos_recibidos`, `check_listo`, `contrato_firmado`, `nom151_constancia`, `entrega_confirmada`. El marcador de audio debe coincidir con la aparición visual y el mensaje del teléfono. Si cambia la renta, no cambia la sincronización. Pausar, reanudar, buscar tiempo, repetir o cambiar de capítulo debe reconstruir el estado del chat/panel correspondiente sin duplicaciones. Si se entregan MP4, entregar además archivos VTT y el mapa de tiempos de cada etapa; si se entregan escenas editables, exponer sus parámetros y eventos. La voz no debe mencionar cifras que no puedan variar.

No usar hoy Ámsterdam 73 como dirección genérica. Usar el nombre de propiedad proporcionado o “Tu propiedad”, renta mensual exacta y perfil de `ImmersiveState`. Los mensajes, panel, recibo, contrato, financiamientos, comparativos y resumen deben coincidir. No inventar propiedades, CLABE reales ni información de clientes.

## 5. Oferta comercial vigente (no cambiar valores)

Fuente ejecutable: `src/deckEconomics.ts`. Leer también `docs/AI-STUDIO-OFERTA-COMERCIAL-2027.md` para el contexto comercial, pero este documento reemplaza sus ejemplos de Ámsterdam 73 como historia fija.

| Renta mensual MXN | Tu Renta Pro de contado, sin IVA |
|---|---:|
| Menor $12,000 | Por confirmar |
| $12,000–19,999.99 | $4,899 |
| $20,000–29,999.99 | $5,899 |
| $30,000–39,999.99 | $6,899 |
| $40,000–45,000 inclusive | $8,499 |
| Más de $45,000 | 25% de una mensualidad |

- 3 pagos: +10% sobre contado. 6 pagos: +20%. **Tope de $15,000 sin IVA en cualquier modalidad.** Mostrar IVA/total con centavos consistentes. Check individual $1,499.99 + IVA, acreditable a Pro de la misma renta.
- Inmobiliaria, cartera propia: 10% de Pro efectivamente cobrada **sin IVA, en saldo para próximas Pro**. Referido externo: 10% de Pro efectivamente cobrada sin IVA, en efectivo después de dos mensualidades de la renta pagadas. No sumar ambos como ganancia automática de cada venta ni convertir saldo en efectivo. No prometer renta gratis.
- Adelanto de Comisiones: 50% de comisión pactada al firmar, resto con la primera renta; sujeto a evaluación y domiciliación. No decir entrega de llaves como segundo hito. Una mensualidad de comisión es un ejemplo, no una tarifa universal. El inquilino no paga esa comisión.
- Participación prevista para enero 2027: sobre comisiones de desembolso efectivamente cobradas, no sobre montos del crédito; términos a confirmar y liquidación acumulada en diciembre. No confundir con las reglas de Pro.
- Los ejemplos financieros son condicionales. No afirmar que pagar Pro basta para aprobar crédito. No modificar pricing, deducir costos de inversión ni hacer proyecciones de inversionistas. Sin importes hardcodeados dentro de las escenas/voz.

## 6. Criterios de aprobación

1. Reproducir una historia completa por perfil; para la misma renta verificar los montos y el texto del teléfono, panel, contrato, recibo, Pro, comisiones y cálculo comercial.
2. Ejecutar casos de $12,000, $19,999.99, $20,000, $40,000, $45,000 y una renta en la que se alcance el tope; adicionalmente probar por debajo de $12,000 y un valor con centavos. Cambiar perfil y renta a mitad del recorrido. No aparecen escenas del otro perfil ni Ámsterdam 73 / $24,500 cuando no corresponde.
3. Los subtítulos, voz, animaciones y mensajes están sincronizados; cada texto queda legible el tiempo que necesita. No acelerarlos para cumplir una duración arbitraria. Revisar enlaces, Check, firma, conciliación, visita y todos los hitos con el reloj real.
4. El iPhone permanece integrado visualmente con la acción del video; no duplicar teléfonos, ni correr dos relojes independientes. Mantener controles de reproducción, voz, pausa y replay.
5. Diseño coherente con la V24: una pantalla por etapa, sin headers ni eyebrows, pocos textos, tipografía y paleta vigentes. En móvil, layout sin contenido cortado.
6. Mantener las tres rutas, perfil y renta editables, precios de mercado dinámicos, modalidades, saldo vs efectivo, resumen comercial y cierre interactivo. No sustituirlos por cifras fijas. Conservar los assets originales.
7. Compilar y probar: `npm ci`, `npx tsc --noEmit`, `node --import tsx --test src/*.test.ts`, `npm run build`. `package-lock.json` corresponde a esta versión; si se usa Bun, actualizar su lockfile. No subir llaves ni credenciales.

**Entregable final:** implementación reutilizable, assets nuevos versionados y mapa de tiempos verificable. No entregar solo capturas de preview ni un único video rígido. Mantener el motor de escenario como fuente única e informar qué quedó sincronizado en cada capítulo. Usar la libertad de dirección visual de Gemini para elevar calidad sin cambiar el producto ni las reglas comerciales.
