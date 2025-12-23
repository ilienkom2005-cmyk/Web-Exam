function showToast(message, isError = true) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = isError
    ? 'fixed top-4 right-4 px-4 py-2 rounded shadow bg-red-500 text-white z-50'
    : 'fixed top-4 right-4 px-4 py-2 rounded shadow bg-green-500 text-white z-50';
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 5000);
}

document.getElementById('auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const login = document.getElementById('login').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!login || !password) {
    showToast('Логин и пароль обязательны.');
    return;
  }

  try {
    const snapshot = await db.ref('Authorisation').orderByChild('login').equalTo(login).once('value');
    const data = snapshot.val();

    if (!data) {
      showToast('Неверный логин или пароль.');
      return;
    }

    let foundUser = null;
    for (let key in data) {
      if (data[key].password === password) {
        foundUser = { id: key, ...data[key] };
        break;
      }
    }

    if (!foundUser) {
      showToast('Неверный логин или пароль.');
      return;
    }

    // Сохраняем пользователя в localStorage (для сессии)
    localStorage.setItem('currentUser', JSON.stringify(foundUser));
    showToast('Успешный вход!', false);

    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1500);

  } catch (error) {
    console.error('Ошибка авторизации:', error);
    showToast('Ошибка сервера.');
  }
});