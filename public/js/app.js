let currentUser = null;
const app = document.getElementById('app');

/* ════════════════════════════════
   УТИЛИТЫ
   ════════════════════════════════ */

function showMsg(el, type, text) {
    el.className = 'msg ' + type;
    el.textContent = text;
}

function isDesktop() {
    return window.innerWidth >= 768;
}

/* Обёртка страниц на десктопе:
   sidebar слева + main-content справа */
function buildLayout(sidebarHTML, contentHTML) {
    if (isDesktop()) {
        app.innerHTML = `
            <div class="sidebar">${sidebarHTML}</div>
            <div class="main-content">${contentHTML}</div>
        `;
    } else {
        app.innerHTML = contentHTML;
    }
}

/* Сайдбар для авторизованного пользователя */
function userSidebar(activePage) {
    const initials = currentUser
        ? (currentUser.first_name[0] + currentUser.last_name[0]).toUpperCase()
        : '';

    return `
        <div class="sidebar-brand">
            <div class="sidebar-eyebrow">Ресторан</div>
            <div class="sidebar-title">Я буду кушац</div>
            <div class="sidebar-divider">
                <span></span>
                <i class="ti ti-tools-kitchen-2" aria-hidden="true"></i>
                <span></span>
            </div>
            <div class="sidebar-sub">Бронирование столиков</div>
        </div>
        <nav class="sidebar-nav">
            <button class="sidebar-nav-item ${activePage==='booking'?'active':''}"
                id="sb-booking">
                <i class="ti ti-calendar-plus" aria-hidden="true"></i>
                Забронировать столик
            </button>
            <button class="sidebar-nav-item ${activePage==='mybookings'?'active':''}"
                id="sb-mybookings">
                <i class="ti ti-list-details" aria-hidden="true"></i>
                Мои бронирования
            </button>
        </nav>
        <div class="sidebar-footer">
            <div class="sidebar-user">
                <div class="sidebar-avatar">${initials}</div>
                <div>
                    <div class="sidebar-user-name">
                        ${currentUser.first_name} ${currentUser.last_name}
                    </div>
                    <div class="sidebar-user-role">Гость</div>
                </div>
            </div>
            <button class="btn btn-outline-red" id="sb-logout">
                Выйти
            </button>
        </div>
    `;
}

/* Сайдбар для администратора */
function adminSidebar(activePage) {
    return `
        <div class="sidebar-brand">
            <div class="sidebar-eyebrow">Ресторан</div>
            <div class="sidebar-title">Я буду кушац</div>
            <div class="sidebar-divider">
                <span></span>
                <i class="ti ti-tools-kitchen-2" aria-hidden="true"></i>
                <span></span>
            </div>
            <div class="sidebar-sub">Панель управления</div>
        </div>
        <nav class="sidebar-nav">
            <button class="sidebar-nav-item ${activePage==='admin'?'active':''}"
                id="sb-admin">
                <i class="ti ti-layout-dashboard" aria-hidden="true"></i>
                Все бронирования
            </button>
        </nav>
        <div class="sidebar-footer">
            <div class="sidebar-user">
                <div class="sidebar-avatar">A</div>
                <div>
                    <div class="sidebar-user-name">Администратор</div>
                    <div class="sidebar-user-role">admin</div>
                </div>
            </div>
            <button class="btn btn-outline-red" id="sb-logout">
                Выйти
            </button>
        </div>
    `;
}

/* Вешаем обработчики сайдбара */
function bindSidebarUser() {
    document.getElementById('sb-booking')
        ?.addEventListener('click', renderBooking);
    document.getElementById('sb-mybookings')
        ?.addEventListener('click', renderMyBookings);
    document.getElementById('sb-logout')
        ?.addEventListener('click', () => { currentUser = null; renderHome(); });
}

function bindSidebarAdmin() {
    document.getElementById('sb-admin')
        ?.addEventListener('click', renderAdmin);
    document.getElementById('sb-logout')
        ?.addEventListener('click', () => { currentUser = null; renderHome(); });
}

/* ════════════════════════════════
   МАСКА ТЕЛЕФОНА
   ════════════════════════════════ */

function setupPhoneMask(inputId) {
    const el = document.getElementById(inputId);
    if (!el) return;

    el.addEventListener('keydown', function(e) {
        if (e.key === 'Backspace') {
            e.preventDefault();
            let digits = this.value.replace(/\D/g, '');
            if (digits.length > 1) digits = digits.slice(0, -1);
            else { this.value = ''; return; }
            this.value = buildPhone(digits);
        }
    });

    el.addEventListener('input', function() {
        let n = this.value.replace(/\D/g, '');
        if (n.length > 11) n = n.slice(0, 11);
        if (!n.length) { this.value = ''; return; }
        if (n[0] === '8') n = '7' + n.slice(1);
        if (n[0] !== '7') n = '7' + n;
        this.value = buildPhone(n);
    });
}

function buildPhone(digits) {
    let rest = digits.slice(1);
    let r = '+7';
    if (rest.length > 0) r += '(' + rest.slice(0, 3);
    if (rest.length >= 3) r += ')';
    if (rest.length > 3) r += rest.slice(3, 6);
    if (rest.length > 6) r += '-' + rest.slice(6, 8);
    if (rest.length > 8) r += '-' + rest.slice(8, 10);
    return r;
}

/* ════════════════════════════════
   ГЛАВНАЯ / ВХОД / РЕГИСТРАЦИЯ
   Полноэкранный auth-layout без сайдбара
   ════════════════════════════════ */

function renderHome() {
    app.innerHTML = `
        <div class="home-screen">
            <div class="home-card">
                <div class="home-icon">
                    <i class="ti ti-tools-kitchen-2" aria-hidden="true"></i>
                </div>
                <div class="home-eyebrow">Ресторан</div>
                <h1 class="home-title">Я буду кушац</h1>
                <div class="home-divider">
                    <span></span>
                    <i class="ti ti-tools-kitchen-2" aria-hidden="true"></i>
                    <span></span>
                </div>
                <p class="home-sub">Удобное бронирование столиков онлайн</p>
                <div class="home-features">
                    <div class="home-feature">
                        <i class="ti ti-calendar-check" aria-hidden="true"></i>
                        <span>Бронирование 24/7</span>
                    </div>
                    <div class="home-feature">
                        <i class="ti ti-clock" aria-hidden="true"></i>
                        <span>Быстрое подтверждение</span>
                    </div>
                    <div class="home-feature">
                        <i class="ti ti-star" aria-hidden="true"></i>
                        <span>Отзывы о посещении</span>
                    </div>
                </div>
                <div class="home-buttons">
                    <button class="btn btn-gold" id="loginBtn">
                        Войти в аккаунт
                    </button>
                    <button class="btn btn-ghost" id="registerBtn">
                        Зарегистрироваться
                    </button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('registerBtn').addEventListener('click', renderRegister);
    document.getElementById('loginBtn').addEventListener('click', renderLogin);
}

function renderRegister() {
    app.innerHTML = `
        <div class="auth-screen">
            <div class="auth-left">
                <div class="auth-brand">
                    <div class="auth-eyebrow">Ресторан</div>
                    <div class="auth-title">Я буду кушац</div>
                    <div class="auth-divider">
                        <span></span>
                        <i class="ti ti-tools-kitchen-2" aria-hidden="true"></i>
                        <span></span>
                    </div>
                    <div class="auth-tagline">
                        Создайте аккаунт и начните<br>бронировать столики онлайн
                    </div>
                </div>
                <div class="auth-features">
                    <div class="auth-feature">
                        <i class="ti ti-calendar-check" aria-hidden="true"></i>
                        <span>Онлайн-бронирование 24/7</span>
                    </div>
                    <div class="auth-feature">
                        <i class="ti ti-clock" aria-hidden="true"></i>
                        <span>Мгновенное подтверждение</span>
                    </div>
                    <div class="auth-feature">
                        <i class="ti ti-star" aria-hidden="true"></i>
                        <span>Отзывы после посещения</span>
                    </div>
                </div>
            </div>
            <div class="auth-right">
                <div class="auth-card auth-card-wide">
                    <button class="auth-back" id="backBtn">
                        <i class="ti ti-arrow-left"></i> Назад
                    </button>
                    <h1 class="auth-card-title">Регистрация</h1>
                    <p class="auth-card-sub">Заполните все поля для создания аккаунта</p>
                    <div class="auth-form">
                        <div class="field-row">
                            <div class="field">
                                <label>Имя</label>
                                <input id="first_name" placeholder="Ваше имя" autocomplete="off">
                            </div>
                            <div class="field">
                                <label>Фамилия</label>
                                <input id="last_name" placeholder="Ваша фамилия" autocomplete="off">
                             </div>
                        </div>
                        <div class="field">
                            <label>Логин</label>
                            <input id="login" placeholder="Кириллица, мин. 6 символов">
                        </div>
                        <div class="field">
                            <label>Пароль</label>
                            <input id="password" type="password" placeholder="Минимум 6 символов">
                        </div>
                        <div class="field-row">
                            <div class="field">
                                <label>Телефон</label>
                                <input id="phone" placeholder="+7(...)">
                            </div>
                            <div class="field">
                                <label>Email</label>
                                <input id="email" placeholder="example@mail.ru">
                            </div>
                        </div>
                        <div id="message" class="msg"></div>
                        <button class="btn btn-gold" id="registerSubmit">
                            Зарегистрироваться
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.getElementById('backBtn').addEventListener('click', renderHome);
    document.getElementById('registerSubmit').addEventListener('click', register);
    // Автозаглавная буква
    ['first_name', 'last_name'].forEach(id => {
        document.getElementById(id)
            .addEventListener('input', function() {
                const pos = this.selectionStart;
                const val = this.value;
                if (val.length > 0) {
                    this.value = val.charAt(0).toUpperCase()
                        + val.slice(1);
                    this.setSelectionRange(pos, pos);
                }
            });
    });
    setupPhoneMask('phone');
}

async function register() {
    const login      = document.getElementById('login').value.trim();
    const password   = document.getElementById('password').value.trim();
    const first_name = document.getElementById('first_name').value.trim();
    const last_name  = document.getElementById('last_name').value.trim();
    const phone      = document.getElementById('phone').value.trim();
    const email      = document.getElementById('email').value.trim();
    const msg        = document.getElementById('message');

    if (!login || !password || !first_name || !last_name || !phone || !email)
        return showMsg(msg, 'err', 'Заполните все поля');
    if (!/^[а-яёА-ЯЁ]{6,}$/.test(login))
        return showMsg(msg, 'err', 'Логин — только кириллица, не менее 6 символов');
    if (password.length < 6)
        return showMsg(msg, 'err', 'Пароль должен быть не менее 6 символов');
    if (!/^\+7\(\d{3}\)\d{3}-\d{2}-\d{2}$/.test(phone))
        return showMsg(msg, 'err', 'Телефон в формате +7(XXX)XXX-XX-XX');
    const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email))
        return showMsg(msg, 'err', 'Введите корректный email (например: name@mail.ru)');

    const localPart = email.split('@')[0];
    if (/^\d+$/.test(localPart))
        return showMsg(msg, 'err', 'Email не может состоять только из цифр');
    
    const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password, first_name, last_name, phone, email })
    });
    const data = await response.json();
    if (response.ok) showMsg(msg, 'ok', 'Готово! Теперь войдите в систему.');
    else showMsg(msg, 'err', data.message);
}

function renderLogin() {
    app.innerHTML = `
        <div class="auth-screen">
            <div class="auth-left">
                <div class="auth-brand">
                    <div class="auth-eyebrow">Ресторан</div>
                    <div class="auth-title">Я буду кушац</div>
                    <div class="auth-divider">
                        <span></span>
                        <i class="ti ti-tools-kitchen-2" aria-hidden="true"></i>
                        <span></span>
                    </div>
                    <div class="auth-tagline">
                        Войдите и забронируйте<br>столик в пару кликов
                    </div>
                </div>
                <div class="auth-features">
                    <div class="auth-feature">
                        <i class="ti ti-calendar-check" aria-hidden="true"></i>
                        <span>Онлайн-бронирование 24/7</span>
                    </div>
                    <div class="auth-feature">
                        <i class="ti ti-clock" aria-hidden="true"></i>
                        <span>Мгновенное подтверждение</span>
                    </div>
                    <div class="auth-feature">
                        <i class="ti ti-star" aria-hidden="true"></i>
                        <span>Отзывы после посещения</span>
                    </div>
                </div>
            </div>
            <div class="auth-right">
                <div class="auth-card">
                    <button class="auth-back" id="backBtn">
                        <i class="ti ti-arrow-left"></i> Назад
                    </button>
                    <h1 class="auth-card-title">Вход в аккаунт</h1>
                    <p class="auth-card-sub">Введите логин и пароль</p>
                    <div class="auth-form">
                        <div class="field">
                            <label>Логин</label>
                            <input id="login" placeholder="Ваш логин">
                        </div>
                        <div class="field">
                            <label>Пароль</label>
                            <input id="password" type="password" placeholder="Ваш пароль">
                        </div>
                        <div id="message" class="msg"></div>
                        <button class="btn btn-gold" id="loginSubmit">
                            Войти
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.getElementById('backBtn').addEventListener('click', renderHome);
    document.getElementById('loginSubmit').addEventListener('click', loginUser);
}

async function loginUser() {
    const login    = document.getElementById('login').value.trim();
    const password = document.getElementById('password').value.trim();
    const msg      = document.getElementById('message');

    if (!login || !password) return showMsg(msg, 'err', 'Введите логин и пароль');

    if (login === 'admin' && password === 'restaurant') {
        currentUser = { login: 'admin', isAdmin: true };
        return renderAdmin();
    }

    const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password })
    });
    const data = await response.json();
    if (response.ok) { currentUser = data.user; renderUserDashboard(); }
    else showMsg(msg, 'err', data.message);
}

/* ════════════════════════════════
   ЛИЧНЫЙ КАБИНЕТ
   ════════════════════════════════ */

/* ════════════════════════════════
   ЛИЧНЫЙ КАБИНЕТ
   ════════════════════════════════ */

function renderUserDashboard() {
    const content = `
        <div class="dash-header">
            <div class="greeting">Добро пожаловать</div>
            <div class="name">${currentUser.first_name} ${currentUser.last_name}</div>
        </div>
        <div class="content-header">
            <h2>Личный кабинет</h2>
            <p>Добро пожаловать, ${currentUser.first_name} ${currentUser.last_name}</p>
        </div>
        <div class="dash-menu">
            <button class="menu-card" id="bookBtn">
                <div class="mc-icon">
                    <i class="ti ti-calendar-plus" aria-hidden="true"></i>
                </div>
                <div class="mc-text">
                    <strong>Забронировать столик</strong>
                    <span>Выбрать дату, время и гостей</span>
                </div>
            </button>
            <button class="menu-card" id="myBookingsBtn">
                <div class="mc-icon">
                    <i class="ti ti-list-details" aria-hidden="true"></i>
                </div>
                <div class="mc-text">
                    <strong>Мои бронирования</strong>
                    <span>История и статусы заявок</span>
                </div>
            </button>
        </div>
        <div style="padding: 0 24px 40px">
            <button class="btn btn-outline-red" id="logoutBtn"
                style="max-width:220px">
                Выйти из аккаунта
            </button>
        </div>
    `;

    buildLayout(userSidebar(''), content);
    bindSidebarUser();

    document.getElementById('bookBtn')?.addEventListener('click', renderBooking);
    document.getElementById('myBookingsBtn')?.addEventListener('click', renderMyBookings);
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        currentUser = null; renderHome();
    });
}

/* ════════════════════════════════
   БРОНИРОВАНИЕ
   ════════════════════════════════ */

function renderBooking() {
    const content = `
        <div class="page-top">
            <button class="back" id="backBtn">
                <i class="ti ti-arrow-left"></i> Назад
            </button>
            <h2>Бронирование столика</h2>
            <p>Укажите детали вашего визита</p>
        </div>
        <div class="content-header">
            <h2>Бронирование столика</h2>
            <p>Укажите дату, время и количество гостей</p>
        </div>
        <div class="form-body">
            <div class="field-row">
                <div class="field">
                    <label>Дата</label>
                    <input type="date" id="booking_date">
                </div>
                <div class="field">
                    <label>Время</label>
                    <input type="time" id="booking_time">
                </div>
            </div>
            <div class="field-row">
                <div class="field">
                    <label>Количество гостей (1–10)</label>
                    <input type="number" id="guests" min="1" max="10" placeholder="Сколько человек?">
                </div>
                <div class="field">
                    <label>Контактный телефон</label>
                    <input id="booking_phone" placeholder="+7(...)">
                </div>
            </div>
        </div>
        <div class="form-footer">
            <div id="message" class="msg"></div>
            <button class="btn btn-gold" id="bookSubmit">Забронировать</button>
            <button class="btn btn-ghost" id="backBtn2">Назад</button>
        </div>
    `;

    buildLayout(userSidebar('booking'), content);
    bindSidebarUser();

    const now = new Date();
    const todayStr = now.getFullYear() + '-' +
        String(now.getMonth() + 1).padStart(2, '0') + '-' +
        String(now.getDate()).padStart(2, '0');
    const maxStr = (now.getFullYear() + 1) + '-' +
        String(now.getMonth() + 1).padStart(2, '0') + '-' +
        String(now.getDate()).padStart(2, '0');

    const dateInput = document.getElementById('booking_date');
    dateInput.min = todayStr;
    dateInput.max = maxStr;
    document.getElementById('backBtn')?.addEventListener('click', renderUserDashboard);
    document.getElementById('backBtn2')?.addEventListener('click', renderUserDashboard);
    document.getElementById('bookSubmit').addEventListener('click', submitBooking);
    setupPhoneMask('booking_phone');
}

async function submitBooking() {
    const booking_date = document.getElementById('booking_date').value;
    const booking_time = document.getElementById('booking_time').value;
    const guests       = document.getElementById('guests').value;
    const phone        = document.getElementById('booking_phone').value.trim();
    const msg          = document.getElementById('message');

    if (!booking_date || !booking_time || !guests || !phone)
        return showMsg(msg, 'err', 'Заполните все поля');
    if (guests < 1 || guests > 10)
        return showMsg(msg, 'err', 'Количество гостей от 1 до 10');
    if (!/^\+7\(\d{3}\)\d{3}-\d{2}-\d{2}$/.test(phone))
        return showMsg(msg, 'err', 'Телефон в формате +7(XXX)XXX-XX-XX');

    const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            user_id: currentUser.id, booking_date, booking_time, guests, phone
        })
    });
    const data = await response.json();
    if (response.ok) showMsg(msg, 'ok', 'Заявка отправлена! Ожидайте подтверждения.');
    else showMsg(msg, 'err', data.message);
}

/* ════════════════════════════════
   МОИ БРОНИРОВАНИЯ
   ════════════════════════════════ */

async function renderMyBookings() {
    buildLayout(userSidebar('mybookings'),
        `<div class="loading">Загрузка<div class="spinner"></div></div>`);
    bindSidebarUser();

    const response = await fetch(`/api/bookings/${currentUser.id}`);
    const bookings = await response.json();

    let html = `
        <div class="page-top">
            <button class="back" id="backBtn">
                <i class="ti ti-arrow-left"></i> Назад
            </button>
            <h2>Мои бронирования</h2>
            <p>${bookings.length} заявок</p>
        </div>
        <div class="content-header">
            <h2>Мои бронирования</h2>
            <p>${bookings.length} заявок в истории</p>
        </div>
    `;

    if (bookings.length === 0) {
        html += `<div class="empty">
            <i class="ti ti-calendar-off" aria-hidden="true"></i>
            <p>У вас пока нет бронирований</p>
        </div>`;
    } else {
        html += `<div class="list-wrap">`;
        bookings.forEach(b => {
            const badgeCls = b.status === 'Посещение состоялось' ? 'badge-visited'
                           : b.status === 'Отменено'             ? 'badge-cancelled'
                           : 'badge-new';
            const date = (() => { const [y,m,d] = b.booking_date.split('T')[0].split('-'); return new Date(y,m-1,d).toLocaleDateString('ru-RU', {day:'numeric',month:'long',year:'numeric'}); })();
            const time = b.booking_time.slice(0, 5);

            html += `
                <div class="bk-card">
                    <div class="bk-card-head">
                        <div>
                            <div class="bk-date">${date}</div>
                            <div class="bk-time">${time}</div>
                        </div>
                        <span class="badge ${badgeCls}">${b.status}</span>
                    </div>
                    <div class="bk-card-body">
                        <div class="bk-row">
                            <span class="lbl">Гостей</span>
                            <span class="val">${b.guests} чел.</span>
                        </div>
                        <div class="bk-row">
                            <span class="lbl">Телефон</span>
                            <span class="val">${b.phone}</span>
                        </div>
                    </div>
            `;

            if (b.status === 'Посещение состоялось') {
                html += `<div class="bk-card-foot">`;
                if (b.review) {
                    html += `
                        <div class="review-lbl">Ваш отзыв</div>
                        <div class="review-shown">${b.review}</div>
                    `;
                } else {
                    html += `
                        <div class="field" style="margin-bottom:10px">
                            <label>Оставить отзыв</label>
                            <textarea id="review_${b.id}"
                                placeholder="Расскажите о посещении..."></textarea>
                        </div>
                        <button class="btn btn-gold btn-sm"
                            onclick="submitReview(${b.id})">
                            Отправить отзыв
                        </button>
                        <span id="reviewMsg_${b.id}"
                              style="font-size:13px;margin-left:8px"></span>
                    `;
                }
                html += `</div>`;
            }
            html += `</div>`;
        });
        html += `</div>`;
    }

    const mainEl = document.querySelector('.main-content') || app;
    mainEl.innerHTML = html;
    document.getElementById('backBtn')?.addEventListener('click', renderUserDashboard);
}

async function submitReview(bookingId) {
    const review = document.getElementById(`review_${bookingId}`).value;
    const msgEl  = document.getElementById(`reviewMsg_${bookingId}`);

    if (!review.trim()) {
        msgEl.style.color = 'var(--red)'; msgEl.textContent = 'Напишите отзыв'; return;
    }

    const response = await fetch(`/api/bookings/${bookingId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ review })
    });
    const data = await response.json();
    if (response.ok) {
        msgEl.style.color = 'var(--green)'; msgEl.textContent = 'Отзыв сохранён!';
        setTimeout(() => renderMyBookings(), 1000);
    } else {
        msgEl.style.color = 'var(--red)'; msgEl.textContent = data.message;
    }
}

/* ════════════════════════════════
   ПАНЕЛЬ АДМИНИСТРАТОРА
   ════════════════════════════════ */

async function renderAdmin() {
    buildLayout(adminSidebar('admin'),
        `<div class="loading">Загрузка<div class="spinner"></div></div>`);
    bindSidebarAdmin();

    const response = await fetch('/api/admin/bookings');
    const bookings = await response.json();

    const total     = bookings.length;
    const newCount  = bookings.filter(b => b.status === 'Новое').length;
    const visited   = bookings.filter(b => b.status === 'Посещение состоялось').length;
    const cancelled = bookings.filter(b => b.status === 'Отменено').length;

    const html = `
        <div class="admin-header">
            <div class="admin-title">Администратор</div>
            <div class="admin-sub">Управление бронированиями</div>
            <div class="stats-grid">
                <div class="stat-cell"><div class="stat-num s-total">${total}</div><div class="stat-lbl">Всего</div></div>
                <div class="stat-cell"><div class="stat-num s-new">${newCount}</div><div class="stat-lbl">Новых</div></div>
                <div class="stat-cell"><div class="stat-num s-visited">${visited}</div><div class="stat-lbl">Посещений</div></div>
                <div class="stat-cell"><div class="stat-num s-cancel">${cancelled}</div><div class="stat-lbl">Отменено</div></div>
            </div>
        </div>

        <div class="content-header">
            <h2>Все бронирования</h2>
            <p>Управляйте заявками гостей</p>
        </div>

        <div class="stats-desktop">
            <div class="stat-card">
                <div class="num s-total">${total}</div>
                <div class="lbl">Всего</div>
            </div>
            <div class="stat-card">
                <div class="num s-new">${newCount}</div>
                <div class="lbl">Новых</div>
            </div>
            <div class="stat-card">
                <div class="num s-visited">${visited}</div>
                <div class="lbl">Посещений</div>
            </div>
            <div class="stat-card">
                <div class="num s-cancel">${cancelled}</div>
                <div class="lbl">Отменено</div>
            </div>
        </div>

        <div class="filter-bar">
            <label>Фильтр по статусу</label>
            <select id="filterStatus">
                <option value="все">Все бронирования</option>
                <option value="Новое">Новое</option>
                <option value="Посещение состоялось">Посещение состоялось</option>
                <option value="Отменено">Отменено</option>
            </select>
        </div>

        <div id="bookingsList" class="list-wrap"></div>
    `;

    const mainEl = document.querySelector('.main-content') || app;
    mainEl.innerHTML = html;

    window.allAdminBookings = bookings;
    renderAdminList(bookings);

    document.getElementById('filterStatus').addEventListener('change', function() {
        const val = this.value;
        const filtered = val === 'все'
            ? window.allAdminBookings
            : window.allAdminBookings.filter(b => b.status === val);
        renderAdminList(filtered);
    });
}

function renderAdminList(bookings) {
    const container = document.getElementById('bookingsList');
    if (bookings.length === 0) {
        container.innerHTML = `<div class="empty">
            <i class="ti ti-inbox" aria-hidden="true"></i>
            <p>Нет бронирований</p>
        </div>`;
        return;
    }

    let html = '';
    bookings.forEach(b => {
        const badgeCls = b.status === 'Посещение состоялось' ? 'badge-visited'
                       : b.status === 'Отменено'             ? 'badge-cancelled'
                       : 'badge-new';
        const [dy,dm,dd] = b.booking_date.split('T')[0].split('-');
        const date = new Date(dy,dm-1,dd).toLocaleDateString('ru-RU', {day:'numeric',month:'long',year:'numeric'});
        const time     = b.booking_time.slice(0, 5);
        const initials = (b.first_name[0] + b.last_name[0]).toUpperCase();

        html += `
            <div class="bk-card">
                <div class="bk-card-head">
                    <div>
                        <div class="bk-date">${date}</div>
                        <div class="bk-time">${time}</div>
                    </div>
                    <span class="badge ${badgeCls}">${b.status}</span>
                </div>
                <div class="bk-card-body">
                    <div class="client-row">
                        <div class="avatar">${initials}</div>
                        <div>
                            <div class="client-name">${b.first_name} ${b.last_name}</div>
                            <div class="client-login">${b.login}</div>
                        </div>
                    </div>
                    <div class="bk-row">
                        <span class="lbl">Гостей</span>
                        <span class="val">${b.guests} чел.</span>
                    </div>
                    <div class="bk-row">
                        <span class="lbl">Телефон</span>
                        <span class="val">${b.phone}</span>
                    </div>
                </div>
        `;

        if (b.review) {
            html += `<div class="bk-card-foot">
                <div class="review-lbl">Отзыв клиента</div>
                <div class="review-shown">${b.review}</div>
            </div>`;
        }

        html += `<div class="bk-card-foot"><div class="card-actions">`;
        if (b.status !== 'Посещение состоялось') {
            html += `<button class="btn btn-action-green btn-sm"
                onclick="changeStatus(${b.id},'Посещение состоялось')">
                <i class="ti ti-check" aria-hidden="true"></i> Посещение
            </button>`;
        }
        if (b.status !== 'Отменено') {
            html += `<button class="btn btn-action-red btn-sm"
                onclick="changeStatus(${b.id},'Отменено')">
                <i class="ti ti-x" aria-hidden="true"></i> Отменить
            </button>`;
        }
        html += `</div></div></div>`;
    });

    container.innerHTML = html;
}

async function changeStatus(bookingId, status) {
    const response = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    });

    if (response.ok) {
        window.allAdminBookings = window.allAdminBookings.map(b =>
            b.id === bookingId ? { ...b, status } : b
        );
        const filterVal = document.getElementById('filterStatus').value;
        const filtered = filterVal === 'все'
            ? window.allAdminBookings
            : window.allAdminBookings.filter(b => b.status === filterVal);
        renderAdminList(filtered);
    }
}

/* ════════════════════════════════
   СТАРТ
   ════════════════════════════════ */
renderHome();