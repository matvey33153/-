// Получаем элементы
const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');
const imageUpload = document.getElementById('imageUpload');
const loadExampleBtn = document.getElementById('loadExampleBtn');
const topTextInput = document.getElementById('topText');
const bottomTextInput = document.getElementById('bottomText');
const fontSizeSlider = document.getElementById('fontSize');
const fontSizeValue = document.getElementById('fontSizeValue');
const textColorInput = document.getElementById('textColor');
const strokeColorInput = document.getElementById('strokeColor');
const fontFamilySelect = document.getElementById('fontFamily');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');

// Состояние
let currentImage = null;
let imageLoaded = false;

// Настройки по умолчанию
const defaultSettings = {
    topText: 'Верхний текст',
    bottomText: 'Нижний текст',
    fontSize: 40,
    textColor: '#FFFFFF',
    strokeColor: '#000000',
    fontFamily: 'Impact, sans-serif'
};

// Загрузка примера (мем с котом из базы)
function loadExampleImage() {
    const img = new Image();
    // Используем изображение из вашей базы
    img.src = 'meme/Очень смешной кот.webp';
    img.onload = function() {
        currentImage = img;
        imageLoaded = true;
        document.querySelector('.hint').style.display = 'none';
        drawMeme();
    };
    img.onerror = function() {
        // Если изображение не найдено, создаем плейсхолдер
        createPlaceholderImage();
    };
}

// Создание плейсхолдера если изображение не загрузилось
function createPlaceholderImage() {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 600;
    tempCanvas.height = 400;
    const tempCtx = tempCanvas.getContext('2d');
    
    // Рисуем градиентный фон
    const gradient = tempCtx.createLinearGradient(0, 0, 600, 400);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    tempCtx.fillStyle = gradient;
    tempCtx.fillRect(0, 0, 600, 400);
    
    // Рисуем текст
    tempCtx.fillStyle = 'white';
    tempCtx.font = '30px Arial';
    tempCtx.textAlign = 'center';
    tempCtx.fillText('Загрузите свое изображение', 300, 200);
    
    const img = new Image();
    img.src = tempCanvas.toDataURL();
    currentImage = img;
    imageLoaded = true;
    document.querySelector('.hint').style.display = 'none';
    drawMeme();
}

// Основная функция отрисовки
function drawMeme() {
    if (!imageLoaded) return;
    
    // Очищаем холст
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Рисуем изображение
    const imgWidth = currentImage.width;
    const imgHeight = currentImage.height;
    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = imgWidth / imgHeight;
    
    let drawWidth, drawHeight, offsetX = 0, offsetY = 0;
    
    if (imgRatio > canvasRatio) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetY = (canvas.height - drawHeight) / 2;
    } else {
        drawHeight = canvas.height;
        drawWidth = canvas.height * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
    }
    
    ctx.drawImage(currentImage, offsetX, offsetY, drawWidth, drawHeight);
    
    // Получаем настройки текста
    const fontSize = parseInt(fontSizeSlider.value);
    const textColor = textColorInput.value;
    const strokeColor = strokeColorInput.value;
    const fontFamily = fontFamilySelect.value;
    const topText = topTextInput.value || '';
    const bottomText = bottomTextInput.value || '';
    
    // Настройки для текста
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${fontSize}px ${fontFamily}`;
    
    // Рисуем верхний текст
    drawTextWithStroke(topText, canvas.width / 2, 50 + fontSize / 2, textColor, strokeColor);
    
    // Рисуем нижний текст
    drawTextWithStroke(bottomText, canvas.width / 2, canvas.height - 50 - fontSize / 2, textColor, strokeColor);
}

// Функция для рисования текста с обводкой
function drawTextWithStroke(text, x, y, color, strokeColor) {
    if (!text) return;
    
    ctx.lineWidth = 3;
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = color;
    
    // Разбиваем длинный текст на строки
    const maxWidth = canvas.width - 40;
    const words = text.split(' ');
    let lines = [];
    let currentLine = '';
    
    for (let i = 0; i < words.length; i++) {
        const testLine = currentLine + (currentLine ? ' ' : '') + words[i];
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = words[i];
        } else {
            currentLine = testLine;
        }
    }
    if (currentLine) {
        lines.push(currentLine);
    }
    
    // Рисуем каждую строку
    const lineHeight = ctx.measureText('M').width * 1.2;
    const totalHeight = lines.length * lineHeight;
    const startY = y - totalHeight / 2 + lineHeight / 2;
    
    lines.forEach((line, index) => {
        const yPos = startY + index * lineHeight;
        ctx.strokeText(line, x, yPos);
        ctx.fillText(line, x, yPos);
    });
}

// Обновление предпросмотра при изменении настроек
function updateMeme() {
    if (!imageLoaded) return;
    drawMeme();
}

// Загрузка изображения пользователем
imageUpload.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            currentImage = img;
            imageLoaded = true;
            document.querySelector('.hint').style.display = 'none';
            drawMeme();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
});

// События для всех контролов
topTextInput.addEventListener('input', updateMeme);
bottomTextInput.addEventListener('input', updateMeme);
fontSizeSlider.addEventListener('input', function() {
    fontSizeValue.textContent = this.value + 'px';
    updateMeme();
});
textColorInput.addEventListener('input', updateMeme);
strokeColorInput.addEventListener('input', updateMeme);
fontFamilySelect.addEventListener('change', updateMeme);

// Загрузка примера
loadExampleBtn.addEventListener('click', loadExampleImage);

// Скачивание мема
downloadBtn.addEventListener('click', function() {
    if (!imageLoaded) {
        alert('Сначала загрузите изображение!');
        return;
    }
    
    const link = document.createElement('a');
    link.download = 'my_meme.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});

// Сброс настроек
resetBtn.addEventListener('click', function() {
    topTextInput.value = defaultSettings.topText;
    bottomTextInput.value = defaultSettings.bottomText;
    fontSizeSlider.value = defaultSettings.fontSize;
    fontSizeValue.textContent = defaultSettings.fontSize + 'px';
    textColorInput.value = defaultSettings.textColor;
    strokeColorInput.value = defaultSettings.strokeColor;
    fontFamilySelect.value = defaultSettings.fontFamily;
    updateMeme();
});

// Инициализация - загружаем пример при старте
document.addEventListener('DOMContentLoaded', function() {
    // Проверяем, есть ли изображение в базе
    const testImg = new Image();
    testImg.src = 'meme/Очень смешной кот.webp';
    testImg.onload = function() {
        currentImage = testImg;
        imageLoaded = true;
        document.querySelector('.hint').style.display = 'none';
        drawMeme();
    };
    testImg.onerror = function() {
        // Если нет изображения, создаем плейсхолдер
        createPlaceholderImage();
    };
});