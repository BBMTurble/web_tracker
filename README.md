Приложение для централизованного учёта и обработки заявок на запчасти и ремонт спецтехники.  
Проект состоит из бэкенда на Flask (Python) и фронтенда на React. Данные хранятся в PostgreSQL.

Требования:
1) Python 3.12+
2) Node.js 20+
3) PostgreSQL 14+

Инструкция по запуску:
### 1. Клонируйте репозиторий
```bash
git clone https://github.com/BBMTurble/web-tracker.git
cd web-tracker
```

### 2. Настройте базу данных
Создайте базу данных и измените параметры в backend/config.py.

### 3. Запуск бэкенда
```bash
cd backend
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate # Linux/macOS

pip install -r requirements.txt
cp config.py.example config.py   # настройте при необходимости
flask db upgrade                  # создание таблиц (миграции)
python app.py                     # сервер на http://localhost:5000
```

### 4. Запуск фронтенда
```bash
cd frontend
npm install
npm start                       # откроется http://localhost:3000
```
