// Global variables
let currentTour = null;
const API_URL = 'http://localhost:3000/api';

// DOM Elements
const toursContainer = document.getElementById('tours-container');
const bookingForm = document.getElementById('bookingForm');
const bookingModal = new bootstrap.Modal(document.getElementById('bookingModal'));

// Load tours from the API
async function loadTours() {
    try {
        const response = await fetch(`${API_URL}/tours`);
        const tours = await response.json();
        displayTours(tours);
    } catch (error) {
        console.error('Error loading tours:', error);
        showError('Не удалось загрузить туры. Пожалуйста, попробуйте позже.');
    }
}

// Display tours in the container
function displayTours(tours) {
    toursContainer.innerHTML = '';
    tours.forEach(tour => {
        const tourCard = createTourCard(tour);
        toursContainer.appendChild(tourCard);
    });
}

// Create a tour card element
function createTourCard(tour) {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-4';
    
    col.innerHTML = `
        <div class="tour-card">
            <img src="${tour.imageUrl}" alt="${tour.title}" class="card-img-top">
            <div class="card-body">
                <h5 class="card-title">${tour.title}</h5>
                <p class="card-text">${tour.description.substring(0, 100)}...</p>
                <div class="d-flex justify-content-between align-items-center">
                    <span class="price">${tour.price} ₽</span>
                    <button class="btn btn-primary book-btn" data-tour-id="${tour.id}">
                        Забронировать
                    </button>
                </div>
            </div>
        </div>
    `;

    // Add event listener to the book button
    const bookBtn = col.querySelector('.book-btn');
    bookBtn.addEventListener('click', () => openBookingModal(tour));

    return col;
}

// Open booking modal with tour details
function openBookingModal(tour) {
    currentTour = tour;
    bookingModal.show();
}

// Handle booking form submission
bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        tourId: currentTour.id,
        customerName: document.getElementById('customerName').value,
        customerEmail: document.getElementById('customerEmail').value,
        customerPhone: document.getElementById('customerPhone').value,
        numberOfPeople: parseInt(document.getElementById('numberOfPeople').value),
        totalPrice: currentTour.price * parseInt(document.getElementById('numberOfPeople').value)
    };

    try {
        const response = await fetch(`${API_URL}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            const result = await response.json();
            showSuccess('Бронирование успешно создано!');
            bookingModal.hide();
            bookingForm.reset();
        } else {
            throw new Error('Ошибка при создании бронирования');
        }
    } catch (error) {
        console.error('Error creating booking:', error);
        showError('Не удалось создать бронирование. Пожалуйста, попробуйте позже.');
    }
});

// Show success message
function showSuccess(message) {
    // You can implement a toast or alert system here
    alert(message);
}

// Show error message
function showError(message) {
    // You can implement a toast or alert system here
    alert(message);
}

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    loadTours();
});

// Анимации при прокрутке
document.addEventListener('DOMContentLoaded', function() {
    // Инициализация анимаций
    const animateElements = document.querySelectorAll('.animate-fade-in, .animate-fade-in-delay, .animate-fade-in-delay-2, .animate-fade-up, .animate-fade-up-delay, .animate-fade-up-delay-2');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });

    animateElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });

    // Инициализация масок для телефона
    document.querySelectorAll('input[type="tel"]').forEach(initPhoneMask);

    // Инициализация валидации форм
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!validateForm(this)) {
                e.preventDefault();
            }
        });
    });

    // Инициализация обработчика заказа
    initOrderForm();
});

// Маска для телефона
function initPhoneMask(input) {
    input.addEventListener('input', function(e) {
        let x = e.target.value.replace(/\D/g, '').match(/(\d{0,1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/);
        e.target.value = !x[2] ? x[1] : '+7 (' + x[2] + ') ' + (x[3] ? x[3] + '-' + x[4] : x[3]) + (x[5] ? '-' + x[5] : '');
    });
}

// Валидация форм
function validateForm(form) {
    const phoneInput = form.querySelector('input[type="tel"]');
    if (phoneInput && phoneInput.value) {
        const phoneRegex = /^\+7\s?\(?\d{3}\)?\s?\d{3}[- ]?\d{2}[- ]?\d{2}$/;
        if (!phoneRegex.test(phoneInput.value)) {
            alert('Пожалуйста, введите корректный номер телефона в формате +7 (XXX) XXX-XX-XX');
            return false;
        }
    }
    return true;
}

// Обработка формы заказа
function initOrderForm() {
    const orderForm = document.getElementById('orderForm');
    if (!orderForm) return;

    const quantityInput = document.getElementById('quantity');
    const totalPriceElement = document.getElementById('totalPrice');
    const pricePerTicket = parseFloat(document.querySelector('[data-price]')?.dataset.price || 0);

    function updateTotalPrice() {
        const quantity = parseInt(quantityInput.value) || 0;
        const total = quantity * pricePerTicket;
        totalPriceElement.textContent = `${total.toLocaleString()} ₽`;
    }

    quantityInput.addEventListener('input', updateTotalPrice);
    updateTotalPrice();
}

// Добавляем эффекты при наведении для карточек
document.addEventListener('mouseover', function(e) {
    const card = e.target.closest('.feature-card, .info-card, .destination-card, .testimonial-card');
    if (card) {
        card.style.transform = 'translateY(-10px)';
        card.style.boxShadow = '0 6px 12px rgba(0,0,0,0.15)';
    }
});

document.addEventListener('mouseout', function(e) {
    const card = e.target.closest('.feature-card, .info-card, .destination-card, .testimonial-card');
    if (card) {
        card.style.transform = 'translateY(0)';
        card.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    }
}); 