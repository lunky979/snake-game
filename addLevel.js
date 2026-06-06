// Script to add 100 to the current level
const levelElement = document.getElementById('level');
if (levelElement) {
    const currentLevel = parseInt(levelElement.textContent);
    const newLevel = currentLevel + 100;
    levelElement.textContent = newLevel;
    console.log(`Level increased from ${currentLevel} to ${newLevel}`);
} else {
    console.error('Level element not found');
}