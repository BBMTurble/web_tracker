from database import db
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default='user')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    

class Ticket(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    client = db.Column(db.String(120), nullable=False)
    equipment = db.Column(db.String(120), nullable=True)
    win = db.Column(db.String(120), nullable=True)
    description = db.Column(db.Text, nullable=False)
    priority = db.Column(db.String(20), nullable=False)  # например: "низкий", "средний", "высокий"
    status = db.Column(db.String(20), default='В обработке')    # например: "новая", "в работе", "выполнена"
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))  # создатель заявки
    raw_file_path = db.Column(db.String(255), nullable=True)
    formal_file_path = db.Column(db.String(255), nullable=True)

    user = db.relationship('User', backref='tickets')
