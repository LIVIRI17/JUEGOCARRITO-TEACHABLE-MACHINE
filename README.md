# 🚗 Juego de Carrito con Detección de Sueño

Un juego interactivo de conducción que utiliza Teachable Machine de Google para detectar cuando el usuario cierra los ojos y activa advertencias de seguridad.

## 🎮 Características

- **Juego de conducción**: Controla un carrito que se mueve por una ciudad y carretera
- **Detección de ojos cerrados**: Integración con Teachable Machine para detectar cuando el usuario cierra los ojos
- **Sistema de advertencias**: 
  - Mensaje de audio en español: "Advertencia, advertencia, abra los ojos o tome un descanso en algún lugar seguro"
  - Overlay visual rojo con señal de advertencia
  - Pausa automática del juego cuando se detectan ojos cerrados

## 📋 Requisitos Previos

1. Un modelo de Teachable Machine entrenado para detectar ojos abiertos/cerrados
2. Un navegador moderno (Chrome, Firefox, Edge, Safari) con acceso a la cámara
3. Conexión a internet (para cargar las librerías de TensorFlow.js y Teachable Machine)

## 🚀 Configuración Inicial

### Paso 1: Crear el modelo en Teachable Machine

1. Ve a [Teachable Machine - Image Model](https://teachablemachine.withgoogle.com/train/image)
2. Crea un nuevo proyecto con **dos clases**:
   - `ojos_abiertos` (o `eyes_open`)
   - `ojos_cerrados` (o `eyes_closed`)
3. Captura al menos 50-100 imágenes por cada clase:
   - **Clase 1**: Múltiples fotos con los ojos abiertos (diferentes ángulos, iluminación, etc.)
   - **Clase 2**: Múltiples fotos con los ojos cerrados
4. Entrena el modelo (esto puede tomar unos minutos)
5. Una vez entrenado, haz clic en "Export Model"
6. Selecciona "TensorFlow.js" y luego "Upload (shareable link)"
7. Copia la URL que se genera (debe terminar con `/`)

### Paso 2: Configurar el juego

1. Abre `index.html` en tu navegador
2. Haz clic en "Iniciar Cámara"
3. Cuando se solicite, pega la URL de tu modelo de Teachable Machine
4. Permite el acceso a la cámara cuando el navegador lo solicite

**Nota**: La URL se guardará en el almacenamiento local de tu navegador, por lo que solo necesitas ingresarla una vez.

## 🎯 Cómo Jugar

1. **Controles**:
   - **Flechas del teclado** o **WASD** para mover el carrito
   - **Flecha arriba** o **W**: Acelerar
   - **Flechas izquierda/derecha** o **A/D**: Mover lateralmente

2. **Objetivo**: Mantener los ojos abiertos mientras conduces

3. **Advertencia**: Si se detecta que tus ojos están cerrados:
   - El juego se pausa automáticamente
   - Aparece un overlay rojo con señal de advertencia
   - Se reproduce un mensaje de audio en español
   - El juego se reanuda automáticamente cuando abres los ojos

## 📁 Estructura del Proyecto

```
JuegoDormidoDespierto/
│
├── index.html          # Página principal del juego
├── styles.css          # Estilos y diseño visual
├── game.js             # Lógica del juego (carrito, movimiento, entorno)
├── camera.js           # Integración con Teachable Machine y detección
└── README.md           # Este archivo
```

## 🔧 Tecnologías Utilizadas

- **HTML5 Canvas**: Para el renderizado del juego
- **TensorFlow.js**: Para ejecutar modelos de machine learning en el navegador
- **Teachable Machine Image**: Para la detección de imágenes
- **Web Speech API**: Para la síntesis de voz en español
- **CSS3**: Para el diseño moderno y responsive

## 🐛 Solución de Problemas

### El modelo no se carga
- Verifica que la URL termine con `/`
- Asegúrate de que la URL sea pública y accesible
- Revisa la consola del navegador para ver errores específicos

### La cámara no funciona
- Verifica que hayas dado permisos de cámara al navegador
- Asegúrate de que no haya otra aplicación usando la cámara
- Prueba en un navegador diferente

### Las advertencias no se activan
- Verifica que el modelo esté bien entrenado
- Asegúrate de que las clases del modelo contengan palabras como "cerrado", "closed" o "dormido"
- Ajusta el umbral de confianza en `camera.js` (línea 139) si es necesario

### El audio no funciona
- Verifica que tu navegador soporte Web Speech API
- Asegúrate de que el volumen del navegador no esté en mute
- Algunos navegadores requieren interacción del usuario antes de reproducir audio

## 📝 Notas Importantes

- El juego requiere una conexión a internet activa para cargar las librerías
- La detección funciona mejor con buena iluminación
- El modelo debe estar bien entrenado para una detección precisa
- Se recomienda usar Chrome o Edge para la mejor compatibilidad

## 🔒 Privacidad

- Todo el procesamiento de imágenes se realiza localmente en tu navegador
- Las imágenes de la cámara no se envían a ningún servidor
- El modelo de Teachable Machine se carga desde los servidores de Google
- La URL del modelo se almacena solo localmente en tu navegador

## 📄 Licencia

Este proyecto es de código abierto y está disponible para uso educativo y personal.

---

**¡Disfruta del juego y mantén tus ojos abiertos! 👀**

