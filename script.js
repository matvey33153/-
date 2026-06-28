// 1. Наша база данных мемов (массив объектов)
const memesDatabase = [
    { 
        id: 1, 
        title: "Удивленный Блинк", 
        year: "2012", 
        category: "old", 
        img: "meme/Удивленный Блинк.webp",
        history: "Этот парень просто моргнул во время игрового стрима, но его лицо идеально описало крайнее недоумение."
    },
    { 
        id: 2, 
        title: "Мем из будущего", 
        year: "2026", 
        category: "new", 
        img: "meme/Мем из будущего.webp",
        history: "Сгенерировано нейросетью, никто пока не понимает в чем шутка, но всем смешно."
    },
    { 
        id: 3, 
        title: "Очень смешной кот", 
        year: "2016", 
        category: "funny", 
        img: "meme/Очень смешной кот.webp",
        history: "Классика интернета. Кот увидел огурец и решил, что это змея. Видео собрало миллионы просмотров."
    },
    { 
        id: 4, 
        title: "Скучный график", 
        year: "2013", 
        category: "boring", 
        img: "meme/Скучный график.webp",
        history: "Кто-то пытался пошутить про экономику, но шутку поняли только три бухгалтера."
    },
    { 
        id: 5, 
        title: "Народный хит", 
        year: "2011", 
        category: "funny", 
        img: "meme/Народный хит.webp",
        history: "Фотография, которая разлетелась по всем социальным сетям за один вечер и стала шаблоном на годы вперед."
    },
    { 
        id: 6, 
        title: "Абсолютно новый мем", 
        year: "2026", 
        category: "new", 
        img: "meme/Абсолютно новый мем.webp",
        history: "Свежак с последних форумов. Еще даже не успел надоесть."
    }
];

// --- Определяем, на какой мы странице ---
const isTrendsPage = window.location.pathname.includes('trends') || 
                     document.querySelector('nav .active')?.textContent.includes('тренды');

// --- Для страницы трендов: оставляем только чётные мемы (индексы 1, 3, 5...) ---
const memesForPage = isTrendsPage 
    ? memesDatabase.filter((_, index) => index % 2 !== 0) // чётные индексы (0-based)
    : memesDatabase;

// Находим на странице пустой контейнер (сетку), куда будем складывать карточки мемов
const memeGrid = document.getElementById('memeGrid');
// Находим выпадающий список для выбора года
const yearSelect = document.getElementById('yearSelect');
// Находим сразу ВСЕ кнопки категорий (получаем список элементов)
const categoryButtons = document.querySelectorAll('.category-btn');

// Создаем переменную для хранения текущей категории. По умолчанию показываем 'all' (все)
let currentCategory = 'all';

// Функция, которая сама найдет все годы в базе и добавит их в выпадающий список
function fillYearFilter() {
    // Если списка годов на странице вдруг нет, прерываем работу функции
    if (!yearSelect) return;
    
    // Создаем новый список (массив), в котором будут ТОЛЬКО годы из нашей базы данных
    const allYears = memesForPage.map(meme => meme.year);
    
    // Set удаляет повторяющиеся годы (чтобы 2011 не выводился дважды). 
    // Array.from делает из этого обратно обычный массив.
    // sort((a, b) => b - a) упорядочивает эти уникальные годы по убыванию
    const uniqueYears = Array.from(new Set(allYears)).sort((a, b) => b - a);
    
    // Берем каждый уникальный год по очереди
    uniqueYears.forEach(year => {
        // Создаем новый HTML-тег <option>
        const option = document.createElement('option');
        // Задаем ему скрытое значение (для скрипта)
        option.value = year;
        // Задаем ему видимый текст (то, что прочитает пользователь)
        option.textContent = year;
        // Вставляем созданный тег <option> внутрь нашего выпадающего списка
        yearSelect.appendChild(option);
    });
}

// Главная функция: она отбирает нужные мемы и рисует их на экране
function renderMemes() {
    // Если контейнера для карточек нет на странице, прерываем работу
    if (!memeGrid) return;
    
    // Узнаем, какой год прямо сейчас выбран в выпадающем списке
    const selectedYear = yearSelect ? yearSelect.value : 'all';

    // --- Этап фильтрации: отбираем только то, что нужно ---
    // Метод filter оставляет в списке только те мемы, которые пройдут нашу проверку
    let result = memesForPage.filter(meme => {
        // Проверяем год: если выбрано "all" ИЛИ год мема совпадает с выбранным
        const matchYear = (selectedYear === 'all' || meme.year === selectedYear);
        // Проверяем категорию: если выбрано "all" ИЛИ категория мема совпадает с выбранной
        const matchCategory = (currentCategory === 'all' || meme.category === currentCategory);
        
        // Мем остается, только если он подошел и по году, и по категории (&& - логическое И)
        return matchYear && matchCategory;
    });

    // --- Этап отрисовки ---
    // Полностью очищаем сетку от старых карточек, чтобы новые не приклеились к ним
    memeGrid.innerHTML = ""; 

    // Если после фильтрации список оказался пустым (нет таких мемов)
    if (result.length === 0) {
        // Выводим сообщение об отсутствии результатов
        memeGrid.innerHTML = "<p style='grid-column: 1/-1; text-align: center;'>По таким фильтрам мемов не найдено.</p>";
        // Останавливаем функцию, так как рисовать нечего
        return;
    }

    // Перебираем все отфильтрованные мемы по одному
    result.forEach(meme => {
        // Создаем пустой <div> для новой карточки
        const card = document.createElement('div');
        // Вешаем на него CSS-класс 'meme-card', чтобы применились стили из CSS
        card.className = 'meme-card';
        
        // Наполняем карточку HTML-разметкой, подставляя данные конкретного мема (через ${})
        card.innerHTML = `
            <img src="${meme.img}" alt="${meme.title}">
            <h4 style="margin: 10px 0 0 0; text-align: center;">${meme.title}</h4>
            <span style="font-size: 0.8rem; color: #888;">(нажми, чтобы раскрыть)</span>
            
            <div class="meme-details">
                <p><strong>Год:</strong> ${meme.year}</p>
                <p><strong>Категория:</strong> ${meme.category}</p>
                <p><strong>История:</strong> ${meme.history}</p>
            </div>
        `;

        // Учим карточку реагировать на клик мышкой
        card.addEventListener('click', () => {
            // Метод toggle добавляет класс 'expanded', если его нет, и удаляет, если он есть
            card.classList.toggle('expanded');
        });

        // Вставляем полностью готовую карточку в сетку на странице
        memeGrid.appendChild(card);
    });
}

// --- Обработчики событий (учим скрипт реагировать на действия пользователя) ---

// Если на странице есть фильтр по годам...
if (yearSelect) {
    // Когда значение в списке меняется ('change'), заново запускаем отрисовку мемов
    yearSelect.addEventListener('change', renderMemes);
}

// Проходимся по каждой кнопке категории в боковом меню
categoryButtons.forEach(button => {
    // Когда на кнопку кликают...
    button.addEventListener('click', (event) => {
        // 1. Пробегаемся по ВСЕМ кнопкам и отбираем у них класс 'active' (снимаем подсветку)
        categoryButtons.forEach(btn => btn.classList.remove('active'));
        
        // 2. Выдаем класс 'active' ТОЛЬКО той кнопке, на которую сейчас нажали
        event.target.classList.add('active');
        
        // 3. Считываем название категории из атрибута data-category нажатой кнопки
        currentCategory = event.target.dataset.category;
        
        // 4. Перерисовываем мемы с учетом новой выбранной категории
        renderMemes();
    });
});

// Когда весь HTML-документ полностью загрузился в браузере...
document.addEventListener('DOMContentLoaded', () => {
    // Сначала автоматически генерируем выпадающий список годов
    fillYearFilter(); 
    // Затем в первый раз рисуем карточки мемов на экране
    renderMemes();    
});