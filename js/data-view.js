document.addEventListener('DOMContentLoaded', () => {
  const flightsList = document.getElementById('flights-list');
  const emptyMessage = document.getElementById('empty-message');

  // Загружаем рейсы
  db.ref('Flight').on('value', (snapshot) => {
    const data = snapshot.val();
    flightsList.innerHTML = '';

    if (!data) {
      emptyMessage.classList.remove('hidden');
      return;
    }

    emptyMessage.classList.add('hidden');

    // Перебираем все записи в Flight
    Object.entries(data).forEach(([key, flight]) => {
      const div = document.createElement('div');
      div.className = 'bg-white p-4 rounded shadow';
      div.innerHTML = `
        <h3 class="font-bold text-lg">Рейс #${key}</h3>
        <p>Стоимость: <strong>${flight.Cost} руб.</strong></p>
        <p>Время: <strong>${flight.Time} ч</strong></p>
        <p>ID Маршрута: ${flight.ID_Route || '—'}</p>
      `;
      flightsList.appendChild(div);
    });

  }, (error) => {
    console.error('Ошибка загрузки рейсов:', error);
    alert('Не удалось загрузить рейсы.');
  });
});