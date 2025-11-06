// Teachable Machine Model URL
// URL del modelo predeterminado
const DEFAULT_MODEL_URL = "https://teachablemachine.withgoogle.com/models/2-pl_420W/";
let model, webcam, labelContainer, maxPredictions;
let isWarningActive = false;
let warningAudio = null;

// Initialize audio for warning
function initWarningAudio() {
    // Create audio context for text-to-speech warning
    if ('speechSynthesis' in window) {
        // Audio will be created using Web Speech API
    } else {
        console.warn('Web Speech API no está disponible');
    }
}

// Play warning sound
function playWarning() {
    if (isWarningActive) return; // Prevent multiple warnings
    
    isWarningActive = true;
    
    // Show warning overlay
    const warningOverlay = document.getElementById('warning-overlay');
    warningOverlay.classList.remove('hidden');
    
    // Play audio warning using Web Speech API
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance();
        utterance.text = "Advertencia, advertencia, abra los ojos o tome un descanso en algún lugar seguro";
        utterance.lang = 'es-ES';
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        // Play multiple times
        speechSynthesis.speak(utterance);
        
        // Repeat after a delay
        setTimeout(() => {
            if (isWarningActive) {
                speechSynthesis.speak(utterance);
            }
        }, 3000);
    }
    
    // Pause game
    if (window.setGameState) {
        window.setGameState(false);
    }
}

// Hide warning
function hideWarning() {
    if (!isWarningActive) return;
    
    isWarningActive = false;
    
    // Hide warning overlay
    const warningOverlay = document.getElementById('warning-overlay');
    warningOverlay.classList.add('hidden');
    
    // Stop speech
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
    }
    
    // Resume game
    if (window.setGameState) {
        window.setGameState(true);
    }
}

// Initialize Teachable Machine
async function init() {
    // Check if model URL is stored in localStorage, otherwise use default
    let modelURL = localStorage.getItem('teachableMachineModelURL');
    
    if (!modelURL) {
        // Use default model URL
        modelURL = DEFAULT_MODEL_URL;
        
        // Ensure URL ends with /
        if (!modelURL.endsWith('/')) {
            modelURL += '/';
        }
        
        // Save to localStorage for future use
        localStorage.setItem('teachableMachineModelURL', modelURL);
    } else {
        // Ensure stored URL ends with /
        if (!modelURL.endsWith('/')) {
            modelURL += '/';
        }
    }
    
    try {
        // Update status
        document.getElementById('status').textContent = 'Cargando modelo...';
        
        // Ensure URL format is correct
        let baseURL = modelURL.trim();
        if (!baseURL.endsWith('/')) {
            baseURL += '/';
        }
        
        // Construct model URLs
        const modelURL_full = baseURL + "model.json";
        const metadataURL = baseURL + "metadata.json";
        
        console.log("Loading model from:", modelURL_full);
        console.log("Metadata from:", metadataURL);
        
        // Verify URLs are accessible (optional check)
        try {
            const response = await fetch(modelURL_full, { method: 'HEAD' });
            if (!response.ok) {
                console.warn("Model.json might not be accessible:", response.status);
            }
        } catch (fetchError) {
            console.warn("Could not verify model.json accessibility:", fetchError);
            // Continue anyway, as CORS might block HEAD requests but allow the actual load
        }
        
        // Load the model - tmImage.load expects model.json and metadata.json URLs
        model = await tmImage.load(modelURL_full, metadataURL);
        maxPredictions = model.getTotalClasses();
        
        console.log("Model loaded successfully. Classes:", maxPredictions);
        
        // Setup webcam - separate try-catch for camera errors
        try {
            document.getElementById('status').textContent = 'Configurando cámara...';
            const flip = true; // whether to flip the webcam
            webcam = new tmImage.Webcam(400, 400, flip); // width, height, flip
            await webcam.setup(); // request access to the webcam
            await webcam.play();
            window.requestAnimationFrame(loop);
            
            // Clear webcam container and append canvas for preview
            const webcamContainer = document.getElementById("webcam");
            webcamContainer.innerHTML = ''; // Clear any existing content
            
            // The webcam canvas is what shows the video feed
            // Make it visible and styled properly for preview
            webcam.canvas.style.width = '100%';
            webcam.canvas.style.height = 'auto';
            webcam.canvas.style.borderRadius = '10px';
            webcam.canvas.style.display = 'block';
            webcam.canvas.style.transform = 'scaleX(-1)'; // Mirror effect
            webcam.canvas.style.backgroundColor = '#000';
            webcamContainer.appendChild(webcam.canvas);
            
            labelContainer = document.getElementById("label-container");
            for (let i = 0; i < maxPredictions; i++) {
                labelContainer.appendChild(document.createElement("div"));
            }
            
            document.getElementById('status').textContent = 'Modelo cargado - Esperando detección...';
            initWarningAudio();
            
            // Start game automatically once camera is ready
            if (window.setGameState) {
                window.setGameState(true);
            }
        } catch (cameraError) {
            console.error("Error setting up camera:", cameraError);
            
            // Show camera-specific error message
            let cameraErrorMessage = "Error al acceder a la cámara.\n\n";
            cameraErrorMessage += "Detalles: " + cameraError.message + "\n\n";
            cameraErrorMessage += "Posibles soluciones:\n";
            cameraErrorMessage += "1. Asegúrate de permitir el acceso a la cámara cuando el navegador lo solicite\n";
            cameraErrorMessage += "2. Verifica que no haya otra aplicación usando la cámara\n";
            cameraErrorMessage += "3. Revisa la configuración de permisos de cámara en tu navegador\n";
            cameraErrorMessage += "4. Intenta recargar la página y permitir el acceso nuevamente\n";
            cameraErrorMessage += "5. Si usas Chrome/Edge, verifica los permisos en: chrome://settings/content/camera\n\n";
            cameraErrorMessage += "El modelo se cargó correctamente, pero necesitas permitir el acceso a la cámara para continuar.";
            
            alert(cameraErrorMessage);
            document.getElementById('status').textContent = 'Error: Permite acceso a la cámara';
            
            // Show button to retry
            const startButton = document.getElementById("start-camera");
            startButton.style.display = "block";
            startButton.disabled = false;
            startButton.textContent = "Reintentar Cámara";
            
            // Re-throw to be caught by the promise catch
            throw cameraError;
        }
        
    } catch (modelError) {
        console.error("Error loading model:", modelError);
        console.error("Error details:", {
            message: modelError.message,
            stack: modelError.stack,
            modelURL: modelURL
        });
        
        // Clear invalid URL from localStorage
        localStorage.removeItem('teachableMachineModelURL');
        
        // Show detailed error message for model
        let errorMessage = "Error al cargar el modelo.\n\n";
        errorMessage += "Detalles del error: " + modelError.message + "\n\n";
        errorMessage += "URL intentada: " + modelURL + "\n\n";
        errorMessage += "Posibles causas:\n";
        errorMessage += "1. La URL del modelo no es accesible\n";
        errorMessage += "2. El modelo no está disponible públicamente\n";
        errorMessage += "3. Problemas de conexión a internet\n";
        errorMessage += "4. El modelo requiere autenticación\n\n";
        errorMessage += "Se ha limpiado el almacenamiento local. Intenta nuevamente.";
        
        alert(errorMessage);
        document.getElementById('status').textContent = 'Error al cargar modelo';
        
        // Show button to retry
        const startButton = document.getElementById("start-camera");
        startButton.style.display = "block";
        startButton.disabled = false;
        startButton.textContent = "Reintentar";
        
        // Re-throw to be caught by the promise catch
        throw modelError;
    }
}

// Prediction loop
async function loop() {
    webcam.update(); // update the webcam frame - this updates the canvas with video feed
    await predict();
    window.requestAnimationFrame(loop);
}

// Run the webcam image through the image model
async function predict() {
    // predict can take in an image, video or canvas html element
    const prediction = await model.predict(webcam.canvas);
    
    let eyesClosed = false;
    let highestConfidence = 0;
    
    for (let i = 0; i < maxPredictions; i++) {
        const classPrediction = prediction[i].className + ": " + (prediction[i].probability * 100).toFixed(2) + "%";
        labelContainer.childNodes[i].innerHTML = classPrediction;
        
        // Check if eyes are closed
        const className = prediction[i].className.toLowerCase();
        const confidence = prediction[i].probability;
        
        // Check for closed eyes with various possible class names
        if ((className.includes('cerrado') || 
             className.includes('closed') || 
             className.includes('dormido') ||
             className.includes('sleep') ||
             className.includes('cerrar')) && 
            confidence > 0.65) {
            eyesClosed = true;
        }
        
        if (confidence > highestConfidence) {
            highestConfidence = confidence;
        }
    }
    
    // Activate or hide warning based on detection
    if (eyesClosed && highestConfidence > 0.65) {
        playWarning();
        // Notify game that eyes are closed
        if (window.setEyesState) {
            window.setEyesState(false);
        }
    } else {
        hideWarning();
        // Notify game that eyes are open
        if (window.setEyesState) {
            window.setEyesState(true);
        }
    }
}

// Start camera button
document.getElementById("start-camera").addEventListener("click", () => {
    const startButton = document.getElementById("start-camera");
    startButton.disabled = true;
    startButton.textContent = "Cargando...";
    
    init().then(() => {
        // Only hide button if everything succeeded
        startButton.style.display = "none";
        document.getElementById("change-model").style.display = "block";
    }).catch(() => {
        // Button will be shown again in error handlers
        startButton.disabled = false;
    });
});

// Change model button
document.getElementById("change-model").addEventListener("click", () => {
    const newURL = prompt("Ingresa la nueva URL del modelo de Teachable Machine (debe terminar con /):", DEFAULT_MODEL_URL);
    
    if (newURL) {
        let modelURL = newURL.trim();
        
        // Ensure URL ends with /
        if (!modelURL.endsWith('/')) {
            modelURL += '/';
        }
        
        // Save to localStorage
        localStorage.setItem('teachableMachineModelURL', modelURL);
        
        // Reload to apply new model
        location.reload();
    }
});

