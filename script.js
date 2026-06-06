// 游戏配置
const config = {
    gridSize: 20,
    initialSpeed: 150,
    speedIncrease: 10,
    canvasWidth: 400,
    canvasHeight: 400
};

// 游戏状态
const gameState = {
    snake: [],
    food: null,
    direction: 'right',
    nextDirection: 'right',
    score: 0,
    level: 1,
    speed: config.initialSpeed,
    isRunning: false,
    isPaused: false,
    gameLoop: null
};

// DOM 元素
const elements = {
    canvas: document.getElementById('gameCanvas'),
    ctx: null,
    scoreDisplay: document.getElementById('score'),
    levelDisplay: document.getElementById('level'),
    startBtn: document.getElementById('startBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    restartBtn: document.getElementById('restartBtn'),
    directionBtns: document.querySelectorAll('.dir-btn')
};

// 初始化游戏
function initGame() {
    // 设置画布上下文
    elements.ctx = elements.canvas.getContext('2d');
    
    // 初始化事件监听
    setupEventListeners();
    
    // 初始化游戏状态
    resetGame();
    
    // 渲染初始画面
    drawGame();
}

// 重置游戏状态
function resetGame() {
    // 重置蛇的位置和长度
    gameState.snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    
    // 重置方向
    gameState.direction = 'right';
    gameState.nextDirection = 'right';
    
    // 重置分数和等级
    gameState.score = 0;
    gameState.level = 1;
    gameState.speed = config.initialSpeed;
    
    // 重置游戏状态标志
    gameState.isRunning = false;
    gameState.isPaused = false;
    
    // 清除游戏循环
    if (gameState.gameLoop) {
        clearInterval(gameState.gameLoop);
        gameState.gameLoop = null;
    }
    
    // 生成食物
    generateFood();
    
    // 更新显示
    updateScoreDisplay();
    updateLevelDisplay();
    updateButtons();
}

// 设置事件监听器
function setupEventListeners() {
    // 键盘控制
    document.addEventListener('keydown', handleKeyPress);
    
    // 按钮控制
    elements.startBtn.addEventListener('click', startGame);
    elements.pauseBtn.addEventListener('click', togglePause);
    elements.restartBtn.addEventListener('click', restartGame);
    
    // 方向按钮控制
    elements.directionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const newDirection = btn.dataset.direction;
            setDirection(newDirection);
        });
    });
}

// 处理键盘按键
function handleKeyPress(event) {
    switch (event.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            setDirection('up');
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            setDirection('down');
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            setDirection('left');
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            setDirection('right');
            break;
        case ' ': // 空格暂停/继续
            if (gameState.isRunning) {
                togglePause();
            }
            break;
    }
}

// 设置蛇的移动方向
function setDirection(newDirection) {
    // 防止180度转向（不能直接向后移动）
    const oppositeDirections = {
        'up': 'down',
        'down': 'up',
        'left': 'right',
        'right': 'left'
    };
    
    if (newDirection !== oppositeDirections[gameState.direction]) {
        gameState.nextDirection = newDirection;
    }
}

// 开始游戏
function startGame() {
    if (!gameState.isRunning) {
        gameState.isRunning = true;
        gameState.isPaused = false;
        startGameLoop();
        updateButtons();
    }
}

// 切换暂停状态
function togglePause() {
    if (gameState.isRunning) {
        gameState.isPaused = !gameState.isPaused;
        if (gameState.isPaused) {
            clearInterval(gameState.gameLoop);
            drawPauseScreen();
        } else {
            startGameLoop();
        }
        updateButtons();
    }
}

// 重新开始游戏
function restartGame() {
    resetGame();
    drawGame();
}

// 开始游戏循环
function startGameLoop() {
    if (gameState.gameLoop) {
        clearInterval(gameState.gameLoop);
    }
    
    gameState.gameLoop = setInterval(() => {
        if (!gameState.isPaused) {
            updateGame();
            drawGame();
        }
    }, gameState.speed);
}

// 更新游戏状态
function updateGame() {
    // 更新方向
    gameState.direction = gameState.nextDirection;
    
    // 获取蛇头
    const head = { ...gameState.snake[0] };
    
    // 根据方向移动蛇头
    switch (gameState.direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }
    
    // 检查边界碰撞
    if (head.x < 0 || head.x >= config.gridSize || 
        head.y < 0 || head.y >= config.gridSize) {
        gameOver();
        return;
    }
    
    // 检查自身碰撞
    if (checkSelfCollision(head)) {
        gameOver();
        return;
    }
    
    // 将新头添加到蛇的身体
    gameState.snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        // 增加分数
        gameState.score += 10;
        updateScoreDisplay();
        
        // 检查是否升级
        if (gameState.score % 50 === 0) {
            levelUp();
        }
        
        // 生成新食物
        generateFood();
        
        // 蛇不缩短（相当于增长）
    } else {
        // 移除尾部（蛇移动）
        gameState.snake.pop();
    }
}

// 检查自身碰撞
function checkSelfCollision(head) {
    return gameState.snake.slice(1).some(segment => 
        segment.x === head.x && segment.y === head.y
    );
}

// 生成食物
function generateFood() {
    let newFood;
    
    // 确保食物不会生成在蛇身上
    do {
        newFood = {
            x: Math.floor(Math.random() * config.gridSize),
            y: Math.floor(Math.random() * config.gridSize)
        };
    } while (gameState.snake.some(segment => 
        segment.x === newFood.x && segment.y === newFood.y
    ));
    
    gameState.food = newFood;
}

// 升级
function levelUp() {
    gameState.level++;
    updateLevelDisplay();
    
    // 增加游戏速度
    if (gameState.speed > 50) {
        gameState.speed = Math.max(50, gameState.speed - config.speedIncrease);
        
        // 重新启动游戏循环以应用新速度
        if (gameState.isRunning && !gameState.isPaused) {
            startGameLoop();
        }
    }
    
    // 显示升级提示
    drawLevelUpMessage();
}

// 游戏结束
function gameOver() {
    gameState.isRunning = false;
    clearInterval(gameState.gameLoop);
    gameState.gameLoop = null;
    
    updateButtons();
    drawGameOverScreen();
}

// 绘制游戏画面
function drawGame() {
    // 清空画布
    elements.ctx.clearRect(0, 0, config.canvasWidth, config.canvasHeight);
    
    // 绘制网格（可选）
    drawGrid();
    
    // 绘制蛇
    drawSnake();
    
    // 绘制食物
    drawFood();
}

// 绘制网格
function drawGrid() {
    const cellSize = config.canvasWidth / config.gridSize;
    
    elements.ctx.strokeStyle = '#e0e0e0';
    elements.ctx.lineWidth = 0.5;
    
    // 绘制垂直线
    for (let x = 0; x <= config.gridSize; x++) {
        elements.ctx.beginPath();
        elements.ctx.moveTo(x * cellSize, 0);
        elements.ctx.lineTo(x * cellSize, config.canvasHeight);
        elements.ctx.stroke();
    }
    
    // 绘制水平线
    for (let y = 0; y <= config.gridSize; y++) {
        elements.ctx.beginPath();
        elements.ctx.moveTo(0, y * cellSize);
        elements.ctx.lineTo(config.canvasWidth, y * cellSize);
        elements.ctx.stroke();
    }
}

// 绘制蛇
function drawSnake() {
    const cellSize = config.canvasWidth / config.gridSize;
    
    gameState.snake.forEach((segment, index) => {
        // 设置颜色（头部和身体不同）
        if (index === 0) {
            elements.ctx.fillStyle = '#28a745'; // 绿色头部
        } else {
            // 身体颜色渐变
            const intensity = 1 - (index / gameState.snake.length) * 0.3;
            elements.ctx.fillStyle = `rgba(40, 167, 69, ${intensity})`;
        }
        
        // 绘制蛇段
        elements.ctx.fillRect(
            segment.x * cellSize + 1,
            segment.y * cellSize + 1,
            cellSize - 2,
            cellSize - 2
        );
        
        // 绘制边框
        elements.ctx.strokeStyle = '#1e7e34';
        elements.ctx.lineWidth = 1;
        elements.ctx.strokeRect(
            segment.x * cellSize + 1,
            segment.y * cellSize + 1,
            cellSize - 2,
            cellSize - 2
        );
    });
}

// 绘制食物
function drawFood() {
    const cellSize = config.canvasWidth / config.gridSize;
    
    // 绘制红色食物
    elements.ctx.fillStyle = '#dc3545';
    elements.ctx.fillRect(
        gameState.food.x * cellSize + 2,
        gameState.food.y * cellSize + 2,
        cellSize - 4,
        cellSize - 4
    );
    
    // 添加一些细节
    elements.ctx.fillStyle = '#c82333';
    elements.ctx.beginPath();
    elements.ctx.arc(
        gameState.food.x * cellSize + cellSize / 2,
        gameState.food.y * cellSize + cellSize / 2,
        cellSize / 4,
        0,
        Math.PI * 2
    );
    elements.ctx.fill();
}

// 绘制暂停屏幕
function drawPauseScreen() {
    // 半透明遮罩
    elements.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    elements.ctx.fillRect(0, 0, config.canvasWidth, config.canvasHeight);
    
    // 暂停文本
    elements.ctx.fillStyle = '#667eea';
    elements.ctx.font = 'bold 30px Arial';
    elements.ctx.textAlign = 'center';
    elements.ctx.fillText('暂停', config.canvasWidth / 2, config.canvasHeight / 2);
    
    elements.ctx.font = '16px Arial';
    elements.ctx.fillText('按空格键继续', config.canvasWidth / 2, config.canvasHeight / 2 + 30);
}

// 绘制游戏结束屏幕
function drawGameOverScreen() {
    // 半透明遮罩
    elements.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    elements.ctx.fillRect(0, 0, config.canvasWidth, config.canvasHeight);
    
    // 游戏结束文本
    elements.ctx.fillStyle = '#dc3545';
    elements.ctx.font = 'bold 30px Arial';
    elements.ctx.textAlign = 'center';
    elements.ctx.fillText('游戏结束', config.canvasWidth / 2, config.canvasHeight / 2 - 40);
    
    // 显示最终分数
    elements.ctx.fillStyle = 'white';
    elements.ctx.font = '20px Arial';
    elements.ctx.fillText(`最终分数: ${gameState.score}`, config.canvasWidth / 2, config.canvasHeight / 2);
    elements.ctx.fillText(`达到等级: ${gameState.level}`, config.canvasWidth / 2, config.canvasHeight / 2 + 30);
    
    elements.ctx.font = '16px Arial';
    elements.ctx.fillText('点击"重新开始"按钮', config.canvasWidth / 2, config.canvasHeight / 2 + 60);
}

// 绘制升级消息
function drawLevelUpMessage() {
    // 绘制短暂的升级提示
    setTimeout(() => {
        if (gameState.isRunning && !gameState.isPaused) {
            elements.ctx.fillStyle = 'rgba(102, 126, 234, 0.8)';
            elements.ctx.fillRect(config.canvasWidth / 4, config.canvasHeight / 4, config.canvasWidth / 2, config.canvasHeight / 2);
            
            elements.ctx.fillStyle = 'white';
            elements.ctx.font = 'bold 24px Arial';
            elements.ctx.textAlign = 'center';
            elements.ctx.fillText('升级了！', config.canvasWidth / 2, config.canvasHeight / 2 - 10);
            elements.ctx.font = '20px Arial';
            elements.ctx.fillText(`等级 ${gameState.level}`, config.canvasWidth / 2, config.canvasHeight / 2 + 20);
            
            // 1秒后清除提示
            setTimeout(() => {
                if (gameState.isRunning && !gameState.isPaused) {
                    drawGame();
                }
            }, 1000);
        }
    }, 50);
}

// 更新分数显示
function updateScoreDisplay() {
    elements.scoreDisplay.textContent = gameState.score;
}

// 更新等级显示
function updateLevelDisplay() {
    elements.levelDisplay.textContent = gameState.level;
}

// 更新按钮状态
function updateButtons() {
    elements.startBtn.disabled = gameState.isRunning;
    elements.pauseBtn.disabled = !gameState.isRunning;
    elements.restartBtn.disabled = false;
    
    if (gameState.isPaused) {
        elements.pauseBtn.textContent = '继续';
    } else {
        elements.pauseBtn.textContent = '暂停';
    }
}

// 当页面加载完成时初始化游戏
window.addEventListener('load', initGame);