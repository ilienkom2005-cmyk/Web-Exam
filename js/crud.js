document.addEventListener('DOMContentLoaded', () => {

  // === Проверка пользователя ===
  const currentUserStr = localStorage.getItem('currentUser');
  if (!currentUserStr) {
    alert('Доступ запрещён');
    window.location.href = '../pages/auth.html';
    return;
  }
  const currentUser = JSON.parse(currentUserStr);

  // === DOM-элементы ===
  const tabBooking = document.getElementById('tab-booking');
  const tabFlight = document.getElementById('tab-flight');
  const tabPost = document.getElementById('tab-post');
  const itemForm = document.getElementById('item-form');
  const itemIdInput = document.getElementById('item-id');
  const itemTypeInput = document.getElementById('item-type');
  const formFields = document.getElementById('form-fields');
  const itemsList = document.getElementById('items-list');
  const emptyMessage = document.getElementById('empty-message');

  if (!tabBooking || !itemForm || !itemsList) {
    console.error('Не найдены обязательные элементы на странице!');
    return;
  }

  // === Общие функции ===
  function showToast(msg) {
    alert(msg);
  }

  function escapeHtml(text) {
    if (typeof text !== 'string') return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  let routes = [];

// Функция загрузки маршрутов
async function loadRoutes() {
  try {
    const snapshot = await db.ref('Route').once('value');
    const data = snapshot.val();
    if (data) {
      routes = Object.entries(data).map(([id, route]) => ({ id, ...route }));
    }
    updateRouteSelect();
  } catch (error) {
    console.error('Ошибка загрузки маршрутов:', error);
    showToast('Не удалось загрузить маршруты.');
  }
}

// Обновление выпадающего списка
function updateRouteSelect() {
  const select = document.getElementById('route-select');
  select.innerHTML = '<option value="">— Выберите маршрут —</option>';
  routes.forEach(route => {
    const option = document.createElement('option');
    option.value = route.id;
    option.textContent = route.Name; // или `${route.From} → ${route.To}`
    select.appendChild(option);
  });
}

// При переключении на вкладку "Рейсы" — загружаем маршруты
function switchTab(type) {
  currentType = type;
  updateFormFields(type);
  loadItems(type);

  if (type === 'flight') {
    loadRoutes(); // ← Загружаем маршруты только при открытии вкладки Рейсы
  }

  setActiveTab(type);
}

  let currentType = 'booking';

  // === Переключение вкладок ===
  function switchTab(type) {
    currentType = type;
    updateFormFields(type);
    loadItems(type);
    
    // Обновление стилей активной вкладки
    tabBooking.className = type === 'booking' ? 'px-4 py-2 font-medium border-b-2 border-blue-600 text-blue-600' : 'px-4 py-2 font-medium text-gray-500 hover:text-gray-700';
    tabFlight.className = type === 'flight' ? 'px-4 py-2 font-medium border-b-2 border-blue-600 text-blue-600' : 'px-4 py-2 font-medium text-gray-500 hover:text-gray-700';
    tabPost.className = type === 'post' ? 'px-4 py-2 font-medium border-b-2 border-blue-600 text-blue-600' : 'px-4 py-2 font-medium text-gray-500 hover:text-gray-700';
  }

  function updateFormFields(type) {
    formFields.innerHTML = '';
    if (type === 'booking') {
      formFields.innerHTML = `
        <div>
          <label for="name" class="block mb-1 font-medium">Имя / Город</label>
          <input type="text" id="name" required class="w-full px-3 py-2 border rounded" />
        </div>
      `;
    } else if (type === 'flight') {
      formFields.innerHTML = `
        <div>
          <label for="cost" class="block mb-1 font-medium">Стоимость</label>
          <input type="number" id="cost" required class="w-full px-3 py-2 border rounded" />
        </div>
        <div>
          <label for="id_route" class="block mb-1 font-medium">ID Маршрута</label>
          <input type="text" id="id_route" required class="w-full px-3 py-2 border rounded" />
        </div>
        <div>
          <label for="time" class="block mb-1 font-medium">Время (ч)</label>
          <input type="number" step="0.1" id="time" required class="w-full px-3 py-2 border rounded" />
        </div>
      `;
    } else if (type === 'post') {
      formFields.innerHTML = `
        <div>
          <label for="name" class="block mb-1 font-medium">Название роли</label>
          <input type="text" id="name" required class="w-full px-3 py-2 border rounded" />
        </div>
      `;
    }
  }

  function loadItems(type) {
    db.ref(type).once('value').then(snapshot => {
      const data = snapshot.val();
      renderItems(data, type);
    }).catch(err => {
      console.error('Ошибка загрузки:', err);
      showToast('Ошибка загрузки данных');
    });
  }

  function renderItems(data, type) {
    itemsList.innerHTML = '';
    if (!data) {
      emptyMessage.classList.remove('hidden');
      return;
    }
    emptyMessage.classList.add('hidden');

    Object.entries(data).forEach(([key, item]) => {
      const div = document.createElement('div');
      div.className = 'bg-white p-3 rounded shadow flex justify-between';
      let label = '';
      if (type === 'booking') label = item.Name || 'Без имени';
      else if (type === 'flight') label = `Рейс #${key} (${item.Cost} руб.)`;
      else if (type === 'post') label = item.Name || 'Без названия';

      div.innerHTML = `
        <span>${escapeHtml(label)}</span>
        <div>
          <button class="edit-btn text-blue-600 mr-2" data-id="${key}" data-type="${type}">✏️</button>
          <button class="delete-btn text-red-600" data-id="${key}" data-type="${type}">🗑️</button>
        </div>
      `;
      itemsList.appendChild(div);
    });

    // Назначаем обработчики
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        const type = e.target.dataset.type;
        fillForm(id, type, data[id]);
      });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        const type = e.target.dataset.type;
        if (confirm('Удалить?')) {
          db.ref(`${type}/${id}`).remove().then(() => {
            showToast('Удалено!');
            loadItems(type);
          });
        }
      });
    });
  }

  function fillForm(id, type, item) {
    itemIdInput.value = id;
    itemTypeInput.value = type;
    if (type === 'booking' || type === 'post') {
      document.getElementById('name').value = item.Name || '';
    } else if (type === 'flight') {
      document.getElementById('cost').value = item.Cost || '';
      document.getElementById('id_route').value = item.ID_Route || '';
      document.getElementById('time').value = item.Time || '';
    }
  }

  // === Обработчик отправки формы ===
  itemForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = itemIdInput.value.trim();
    const type = itemTypeInput.value || currentType;
    const fields = {};

    if (type === 'booking' || type === 'post') {
      fields.Name = document.getElementById('name').value.trim();
      if (!fields.Name) { showToast('Заполните поле'); return; }
    } else if (type === 'flight') {
      fields.Cost = parseFloat(document.getElementById('cost').value);
      fields.ID_Route = document.getElementById('id_route').value.trim();
      fields.Time = parseFloat(document.getElementById('time').value);
      if (isNaN(fields.Cost) || isNaN(fields.Time) || !fields.ID_Route) {
        showToast('Проверьте поля');
        return;
      }
    }

    if (id) {
      // Обновление
      db.ref(`${type}/${id}`).update(fields).then(() => {
        showToast('Обновлено!');
        resetForm();
        loadItems(type);
      });
    } else {
      // Создание
      db.ref(type).push(fields).then(() => {
        showToast('Добавлено!');
        resetForm();
        loadItems(type);
      });
    }
  });

  function resetForm() {
    itemIdInput.value = '';
    updateFormFields(currentType);
  }

  // === Регистрация обработчиков вкладок ===
  tabBooking.addEventListener('click', () => switchTab('booking'));
  tabFlight.addEventListener('click', () => switchTab('flight'));
  tabPost.addEventListener('click', () => switchTab('post'));

  // === Загружаем первую вкладку ===
  switchTab('booking');

});