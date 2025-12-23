# Используем официальный легковесный образ Nginx
FROM nginx:alpine

# Копируем содержимое папки Web-Exam в корневую директорию Nginx
COPY Web-Exam /usr/share/nginx/html
