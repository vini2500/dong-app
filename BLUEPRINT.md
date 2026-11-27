# Dòng (動) — Blueprint Técnico, Pedagógico y Visual

## 1. Visión del Producto
**Dòng (動)** es una aplicación web móvil (PWA ligera) diseñada a medida para aprender **mandarín tradicional taiwanés (`zh-TW`)** a partir del libro *"Chinese Verbs for Everyday Use (日常華語動詞)"* de Yilian Feng.

### Perfil del Usuario (Reglas de Oro de Diseño)
- **Lengua materna:** Español. **Idioma de apoyo:** Inglés (idioma original del libro).
- **Ubicación y contexto:** Tamsui (淡水), New Taipei City, Taiwán.
- **Tiempo:** Sesiones cortas de 5 a 15 minutos, 100 % en celular y pensada para uso con **una sola mano**.
- **Nivel de lectura:** **Aún no lee caracteres chinos.** Por lo tanto, el **Pinyin con tonos** y el **audio** son los protagonistas absolutos. Los caracteres tradicionales (`繁體中文`) se muestran como apoyo visual gradual (encendibles/apagables) y **nunca** deben bloquear el avance en un juego.
- **Restricciones de costo y almacenamiento:**
  - **$0 en costos extra:** Sin API de Gemini integrada en la app. En su lugar, cada tarjeta tiene un botón **"Copiar duda"** que copia un prompt contextual listo para pegar en Gemini Pro.
  - **0 almacenamiento pesado en el celular:** App desplegada en **Vercel (gratis)** y progreso/errores sincronizados en la nube con **Supabase (gratis)**.

---

## 2. Arquitectura Modular (Regla: cambiar 1 cosa sin romper nada)

Stack recomendado: **Vite + React + Tailwind CSS** (o Next.js ligero) + **Supabase JS** + **ts-fsrs** (o motor SRS liviano en `core/`).

```text
dong-app/
├── public/
│   ├── manifest.json            # Configuración PWA (ícono 動, pantalla completa)
│   └── icons/
├── src/
│   ├── config/
│   │   ├── appConfig.js         # Capas por defecto, velocidades de audio, colores por vista
│   │   └── gamesRegistry.js     # Registro de juegos activos (añadir/quitar 1 línea = activar/desactivar juego)
│   ├── data/
│   │   ├── roadmap.json         # Orden estratégico de misiones (M0 → M5)
│   │   └── lessons/
│   │       ├── m0_cimientos.json
│   │       ├── m1_comida.json
│   │       └── ...              # 1 archivo JSON independiente por misión
│   ├── core/                    # MOTORES DESACOPLADOS (no saben nada de UI)
│   │   ├── audioEngine.js       # Web Speech API zh-TW (1.0x / 0.7x / por bloque) + soporte futuro para MP3
│   │   ├── srsEngine.js         # Repaso espaciado y lista automática de "Enemigos Personales"
│   │   ├── contextPrompt.js     # Construye el texto del botón "Copiar duda" para pegar en Gemini Pro
│   │   └── supabaseSync.js      # Guarda/lee progreso, rachas y errores en la nube (Supabase)
│   ├── modules/                 # JUEGOS Y ACTIVIDADES (plugins independientes)
│   │   ├── AudioLab.jsx         # Escucha a ciegas, audio por bloques, shadowing, tonos
│   │   ├── BlockBuilder.jsx     # Armar la frase con los bloques [ ] del libro + 1-2 bloques trampa
│   │   ├── ContextTrap.jsx      # Trampa realista (distractores de contexto) + completar hueco clave
│   │   ├── Speed60.jsx          # Contrarreloj de 60s + conexión rápida trilingüe (ES / Pinyin / EN)
│   │   ├── QAPingPong.jsx       # "¿Qué dirías tú aquí?" usando pares Q ↔ A + giro local de Taiwán
│   │   └── Quick5Min.jsx        # Sesión exprés de 5 min alimentada por srsEngine.js
│   ├── ui/                      # COMPONENTES VISUALES REUTILIZABLES ("Pop Limpio")
│   │   ├── LayerPills.jsx       # Interruptores superiores: Pinyin / 繁體 / ES / EN
│   │   ├── AudioPill.jsx        # Cápsula azul con onda visual (Normal 1.0x / Lento 0.7x)
│   │   ├── ContextSheet.jsx     # Hoja deslizable inferior (Bottom Sheet) con las capas de contexto
│   │   ├── BottomNav.jsx        # Barra flotante tipo píldora (4 ítems: Hoy, Juegos, Errores, Mapa)
│   │   └── PopCard.jsx          # Tarjeta base con borde negro 2px y sombra dura 3px
│   └── pages/
│       ├── HomeMissions.jsx     # Fondo Durazno #FFD27D
│       ├── GamesHub.jsx         # Fondo Verde Lima #C6F68D
│       ├── ErrorsRescue.jsx     # Fondo Rosa Pop #FFA6C9
│       └── ProgressMap.jsx      # Fondo Lavanda #D8C7FF
```
