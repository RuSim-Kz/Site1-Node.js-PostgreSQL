// Загрузка туров при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    loadTours();
    setupEventListeners();
});

// Настройка обработчиков событий
function setupEventListeners() {
    // Обработчик формы фильтров
    document.getElementById('filterForm').addEventListener('submit', (e) => {
        e.preventDefault();
        loadTours();
    });

    // Обработчик формы покупки
    document.getElementById('purchaseForm').addEventListener('submit', (e) => {
        e.preventDefault();
        handlePurchase();
    });
}

// Загрузка туров с учетом фильтров
async function loadTours() {
    const search = document.getElementById('search').value;
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;
    const duration = document.getElementById('duration').value;

    let url = '/api/tours?';
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (minPrice) url += `minPrice=${minPrice}&`;
    if (maxPrice) url += `maxPrice=${maxPrice}&`;
    if (duration) url += `duration=${duration}`;

    try {
        const response = await fetch(url);
        const tours = await response.json();
        displayTours(tours);
    } catch (error) {
        console.error('Ошибка при загрузке туров:', error);
        alert('Произошла ошибка при загрузке туров');
    }
}

// Отображение туров на странице
function displayTours(tours) {
    const container = document.getElementById('tours-container');
    container.innerHTML = '';

    tours.forEach(tour => {
        const tourCard = createTourCard(tour);
        container.appendChild(tourCard);
    });
}

// Создание карточки тура
function createTourCard(tour) {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-4';
    
    col.innerHTML = `
        <div class="card h-100">
            <img src="${tour.image}" class="card-img-top" alt="${tour.name}">
            <div class="card-body">
                <h5 class="card-title">${tour.name}</h5>
                <p class="card-text">${tour.description}</p>
                <p class="card-text">
                    <small class="text-muted">Длительность: ${tour.duration} дней</small>
                </p>
                <p class="card-text">
                    <strong>Цена: ${tour.price} ₽</strong>
                </p>
                <p class="card-text">
                    <small class="text-muted">Доступно билетов: ${tour.availableTickets}</small>
                </p>
                <button class="btn btn-primary w-100" onclick="openPurchaseModal(${tour.id})" 
                    ${tour.availableTickets === 0 ? 'disabled' : ''}>
                    ${tour.availableTickets === 0 ? 'Нет билетов' : 'Купить'}
                </button>
            </div>
        </div>
    `;
    
    return col;
}

// Открытие модального окна покупки
function openPurchaseModal(tourId) {
    document.getElementById('tourId').value = tourId;
    const modal = new bootstrap.Modal(document.getElementById('purchaseModal'));
    modal.show();
}

// Обработка покупки
async function handlePurchase() {
    const tourId = document.getElementById('tourId').value;
    const customerName = document.getElementById('customerName').value;
    const customerEmail = document.getElementById('customerEmail').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const quantity = document.getElementById('quantity').value;
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tourId,
                customerName,
                customerEmail,
                customerPhone,
                quantity
            })
        });

        if (response.ok) {
            const order = await response.json();
            alert('Заказ успешно оформлен!');
            bootstrap.Modal.getInstance(document.getElementById('purchaseModal')).hide();
            loadTours(); // Обновляем список туров
        } else {
            const error = await response.json();
            alert(error.message || 'Произошла ошибка при оформлении заказа');
        }
    } catch (error) {
        console.error('Ошибка при оформлении заказа:', error);
        alert('Произошла ошибка при оформлении заказа');
    }
} 