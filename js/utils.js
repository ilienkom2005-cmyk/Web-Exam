function showToast(message) {
  alert(message); // или реализуйте toast
}

// Проверка: авторизован ли пользователь и имеет ли роль "Работник"
async function checkWorkerAccess(redirectIfNotWorker = true) {
  const userStr = localStorage.getItem('currentUser');
  if (!userStr) {
    if (redirectIfNotWorker) {
      showToast('Требуется авторизация.');
      setTimeout(() => window.location.href = '../pages/auth.html', 1000);
    }
    return null;
  }

  const user = JSON.parse(userStr);
  const idPost = user.ID_Post;

  if (!idPost) {
    if (redirectIfNotWorker) {
      showToast('У пользователя не указана роль.');
      setTimeout(() => window.location.href = '../pages/auth.html', 1000);
    }
    return null;
  }

  try {
    // Получаем название роли из узла Post
    const snapshot = await db.ref(`Post/${idPost}`).once('value');
    const postData = snapshot.val();

    if (!postData || postData.Name !== "Работник") {
      // Не работник → редирект на бронирование
      if (redirectIfNotWorker) {
        showToast('Доступ разрешён только работникам.');
        setTimeout(() => window.location.href = '../pages/client.html', 1000);
      }
      return null;
    }

    return user; // Работник — доступ разрешён
  } catch (error) {
    console.error('Ошибка проверки роли:', error);
    showToast('Ошибка при проверке прав доступа.');
    setTimeout(() => window.location.href = '../pages/auth.html', 1000);
    return null;
  }
}

// Инициализация: проверяем доступ при загрузке dashboard.html
if (window.location.pathname.includes('dashboard.html')) {
  checkWorkerAccess(true);
}

// Обработчик выхода
function handleLogout() {
  localStorage.removeItem('currentUser');
  showToast('Вы вышли из системы.');
  setTimeout(() => window.location.href = '../pages/auth.html', 1000);
}

// Регистрируем кнопку выхода
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('logout-btn');
  if (btn) {
    btn.addEventListener('click', handleLogout);
  }
});