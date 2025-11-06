// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = canvas.offsetWidth;
canvas.height = canvas.offsetHeight;

// Game state
let gameState = {
    car: {
        x: canvas.width / 2,
        y: canvas.height - 100,
        width: 60,
        height: 100,
        speed: 0,
        maxSpeed: 8,
        acceleration: 0.2,
        deceleration: 0.1
    },
    road: {
        lanes: 3,
        laneWidth: canvas.width / 3,
        lineOffset: 0,
        lineSpeed: 5
    },
    buildings: [],
    trees: [],
    traffic: [],  // Array de autos en el tráfico
    distance: 0,
    gameRunning: false,
    keys: {},
    eyesOpen: false,  // Estado de los ojos (controlado por camera.js)
    gameOver: false
};

// Initialize buildings and trees
function initEnvironment() {
    gameState.buildings = [];
    gameState.trees = [];
    gameState.traffic = [];
    
    // Create buildings on the sides
    for (let i = 0; i < 10; i++) {
        gameState.buildings.push({
            x: Math.random() < 0.5 ? -50 : canvas.width + 50,
            y: i * 150 - 500,
            width: 80,
            height: 100 + Math.random() * 100,
            color: `hsl(${Math.random() * 60 + 180}, 70%, ${40 + Math.random() * 30}%)`
        });
    }
    
    // Create trees
    for (let i = 0; i < 15; i++) {
        gameState.trees.push({
            x: Math.random() * canvas.width,
            y: i * 100 - 500,
            size: 20 + Math.random() * 15
        });
    }
    
    // Initialize traffic cars
    initTraffic();
}

// Initialize traffic cars
function initTraffic() {
    gameState.traffic = [];
    const lanes = 3;
    const laneWidth = canvas.width / lanes;
    
    // Create initial traffic cars
    for (let i = 0; i < 5; i++) {
        const lane = Math.floor(Math.random() * lanes);
        gameState.traffic.push({
            x: (lane * laneWidth) + (laneWidth / 2),
            y: -200 - (i * 300),
            width: 50,
            height: 90,
            lane: lane,
            speed: 2 + Math.random() * 2,
            color: `hsl(${Math.random() * 360}, 70%, 50%)`
        });
    }
}

// Draw road
function drawRoad() {
    // Road background
    ctx.fillStyle = '#34495e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Road surface
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, canvas.height / 3, canvas.width, canvas.height / 3);
    
    // Road lines
    ctx.strokeStyle = '#f39c12';
    ctx.lineWidth = 3;
    ctx.setLineDash([20, 20]);
    
    for (let i = 0; i < gameState.road.lanes + 1; i++) {
        const x = (i * gameState.road.laneWidth) + gameState.road.lineOffset;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    ctx.setLineDash([]);
    
    // Center double line
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 4;
    const centerX = canvas.width / 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 10, 0);
    ctx.lineTo(centerX - 10, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(centerX + 10, 0);
    ctx.lineTo(centerX + 10, canvas.height);
    ctx.stroke();
}

// Draw buildings
function drawBuildings() {
    gameState.buildings.forEach(building => {
        ctx.fillStyle = building.color;
        ctx.fillRect(building.x, building.y, building.width, building.height);
        
        // Windows
        ctx.fillStyle = '#ffd700';
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 5; j++) {
                if (Math.random() > 0.3) {
                    ctx.fillRect(
                        building.x + 10 + i * 20,
                        building.y + 10 + j * 15,
                        8,
                        8
                    );
                }
            }
        }
    });
}

// Draw trees
function drawTrees() {
    gameState.trees.forEach(tree => {
        // Tree trunk
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(tree.x - 5, tree.y, 10, tree.size * 0.4);
        
        // Tree leaves
        ctx.fillStyle = '#27ae60';
        ctx.beginPath();
        ctx.arc(tree.x, tree.y, tree.size, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Draw traffic cars
function drawTraffic() {
    gameState.traffic.forEach(car => {
        // Car body
        ctx.fillStyle = car.color;
        ctx.fillRect(car.x - car.width / 2, car.y - car.height / 2, car.width, car.height);
        
        // Car windows
        ctx.fillStyle = '#3498db';
        ctx.fillRect(car.x - car.width / 2 + 8, car.y - car.height / 2 + 12, car.width - 16, 25);
        ctx.fillRect(car.x - car.width / 2 + 8, car.y + 8, car.width - 16, 20);
        
        // Car wheels
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(car.x - car.width / 2 - 4, car.y - car.height / 2 + 15, 8, 18);
        ctx.fillRect(car.x + car.width / 2 - 4, car.y - car.height / 2 + 15, 8, 18);
        ctx.fillRect(car.x - car.width / 2 - 4, car.y + car.height / 2 - 35, 8, 18);
        ctx.fillRect(car.x + car.width / 2 - 4, car.y + car.height / 2 - 35, 8, 18);
        
        // Car outline
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(car.x - car.width / 2, car.y - car.height / 2, car.width, car.height);
    });
}

// Draw car
function drawCar() {
    const car = gameState.car;
    
    // Car body
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(car.x - car.width / 2, car.y - car.height / 2, car.width, car.height);
    
    // Car windows
    ctx.fillStyle = '#3498db';
    ctx.fillRect(car.x - car.width / 2 + 10, car.y - car.height / 2 + 15, car.width - 20, 30);
    ctx.fillRect(car.x - car.width / 2 + 10, car.y + 10, car.width - 20, 25);
    
    // Car wheels
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(car.x - car.width / 2 - 5, car.y - car.height / 2 + 20, 10, 20);
    ctx.fillRect(car.x + car.width / 2 - 5, car.y - car.height / 2 + 20, 10, 20);
    ctx.fillRect(car.x - car.width / 2 - 5, car.y + car.height / 2 - 40, 10, 20);
    ctx.fillRect(car.x + car.width / 2 - 5, car.y + car.height / 2 - 40, 10, 20);
    
    // Car details
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(car.x - car.width / 2, car.y - car.height / 2, car.width, car.height);
}

// Update game state
function updateGame() {
    if (!gameState.gameRunning) return;
    
    const car = gameState.car;
    
    // Auto-accelerate when eyes are open
    if (gameState.eyesOpen) {
        car.speed = Math.min(car.speed + car.acceleration, car.maxSpeed);
    } else {
        // Decelerate when eyes are closed
        car.speed = Math.max(car.speed - car.deceleration * 2, 0);
    }
    
    // Handle input for steering (left/right)
    if (gameState.keys['ArrowLeft'] || gameState.keys['a'] || gameState.keys['A']) {
        car.x -= (car.speed || 5) * 0.8;
    }
    if (gameState.keys['ArrowRight'] || gameState.keys['d'] || gameState.keys['D']) {
        car.x += (car.speed || 5) * 0.8;
    }
    
    // Manual acceleration override (optional, for testing)
    if (gameState.keys['ArrowUp'] || gameState.keys['w'] || gameState.keys['W']) {
        car.speed = Math.min(car.speed + car.acceleration * 0.5, car.maxSpeed);
    }
    
    // Keep car on screen
    car.x = Math.max(car.width / 2, Math.min(canvas.width - car.width / 2, car.x));
    
    // Update road
    gameState.road.lineOffset += gameState.road.lineSpeed * (car.speed / car.maxSpeed);
    if (gameState.road.lineOffset >= gameState.road.laneWidth) {
        gameState.road.lineOffset = 0;
    }
    
    // Update buildings
    gameState.buildings.forEach(building => {
        building.y += gameState.road.lineSpeed * (car.speed / car.maxSpeed);
        if (building.y > canvas.height) {
            building.y = -building.height;
            building.x = Math.random() < 0.5 ? -50 : canvas.width + 50;
        }
    });
    
    // Update trees
    gameState.trees.forEach(tree => {
        tree.y += gameState.road.lineSpeed * (car.speed / car.maxSpeed);
        if (tree.y > canvas.height) {
            tree.y = -100;
            tree.x = Math.random() * canvas.width;
        }
    });
    
    // Update traffic
    const lanes = 3;
    const laneWidth = canvas.width / lanes;
    const roadSpeed = gameState.road.lineSpeed * (car.speed / car.maxSpeed);
    
    gameState.traffic.forEach(trafficCar => {
        // Move traffic cars down (they're coming towards the player)
        trafficCar.y += roadSpeed + trafficCar.speed;
        
        // Keep cars in their lane
        const targetX = (trafficCar.lane * laneWidth) + (laneWidth / 2);
        trafficCar.x += (targetX - trafficCar.x) * 0.1;
        
        // Remove cars that have passed and add new ones
        if (trafficCar.y > canvas.height + 100) {
            trafficCar.y = -200;
            trafficCar.lane = Math.floor(Math.random() * lanes);
            trafficCar.speed = 2 + Math.random() * 2;
            trafficCar.color = `hsl(${Math.random() * 360}, 70%, 50%)`;
        }
    });
    
    // Check for collisions
    checkCollisions();
    
    // Update distance
    gameState.distance += car.speed * 0.1;
    
    // Update UI
    document.getElementById('speed').textContent = Math.round(car.speed * 10) + ' km/h';
    document.getElementById('distance').textContent = Math.round(gameState.distance) + ' m';
}

// Check for collisions with traffic
function checkCollisions() {
    const playerCar = gameState.car;
    
    gameState.traffic.forEach(trafficCar => {
        // Simple rectangle collision detection
        if (playerCar.x < trafficCar.x + trafficCar.width / 2 &&
            playerCar.x + playerCar.width / 2 > trafficCar.x - trafficCar.width / 2 &&
            playerCar.y < trafficCar.y + trafficCar.height / 2 &&
            playerCar.y + playerCar.height / 2 > trafficCar.y - trafficCar.height / 2) {
            
            // Collision detected!
            gameState.gameOver = true;
            gameState.gameRunning = false;
            gameState.car.speed = 0;
            
            // Show game over message
            const overlay = document.getElementById('warning-overlay');
            overlay.classList.remove('hidden');
            const warningContent = overlay.querySelector('.warning-content');
            warningContent.innerHTML = `
                <div class="warning-icon">💥</div>
                <h2>¡COLISIÓN!</h2>
                <p>Has chocado con otro auto</p>
                <p style="font-size: 1em; margin-top: 20px;">Presiona F5 para reiniciar</p>
            `;
            
            // Stop the game
            if (window.setGameState) {
                window.setGameState(false);
            }
        }
    });
}

// Game loop
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawRoad();
    drawBuildings();
    drawTrees();
    drawTraffic();  // Draw traffic before player car
    drawCar();
    
    if (!gameState.gameOver) {
        updateGame();
    }
    
    requestAnimationFrame(gameLoop);
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    gameState.keys[e.key] = true;
    if (gameState.keys['ArrowUp'] || gameState.keys['w'] || gameState.keys['W']) {
        if (!gameState.gameRunning && gameState.car.speed === 0) {
            gameState.gameRunning = true;
            document.getElementById('status').textContent = 'Jugando';
        }
    }
});

document.addEventListener('keyup', (e) => {
    gameState.keys[e.key] = false;
});

// Handle window resize
window.addEventListener('resize', () => {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    gameState.car.x = canvas.width / 2;
    gameState.car.y = canvas.height - 100;
    gameState.road.laneWidth = canvas.width / 3;
    initEnvironment();
    gameState.gameOver = false;
});

// Initialize
initEnvironment();
gameLoop();

// Export function to control game from camera.js
window.setGameState = function(running) {
    gameState.gameRunning = running;
    if (!running) {
        gameState.car.speed = 0;
        document.getElementById('status').textContent = 'Pausado';
    } else {
        document.getElementById('status').textContent = 'Jugando';
    }
};

// Export function to set eyes state from camera.js
window.setEyesState = function(open) {
    gameState.eyesOpen = open;
    if (open && !gameState.gameRunning) {
        // Start game automatically when eyes are detected as open
        gameState.gameRunning = true;
        document.getElementById('status').textContent = 'Jugando';
    }
};

