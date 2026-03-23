from flask import Flask
from config import Config
from database import db
from routes import auth, tickets, suppliers, clients, logs
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask import send_from_directory
from flask_migrate import Migrate
from models import *

app = Flask(__name__)
app.config.from_object(Config)
migrate = Migrate(app, db)

db.init_app(app)
CORS(app)
jwt = JWTManager(app)

app.register_blueprint(auth.bp)
app.register_blueprint(tickets.bp)
app.register_blueprint(suppliers.bp)
app.register_blueprint(clients.bp)
app.register_blueprint(logs.bp)

@app.route('/')
def index():
    return 'Сервер работает!'

@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    return send_from_directory('uploads', filename)


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(host='0.0.0.0', port=5000, debug=True, ssl_context=('server.crt', 'server.key'))