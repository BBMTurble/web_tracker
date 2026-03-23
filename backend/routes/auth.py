from flask import Blueprint, request, jsonify
from models import User
from database import db
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from routes.auth_utils import admin_required, log_action


bp = Blueprint('auth', __name__, url_prefix='/auth')

@bp.route('/register', methods=['POST'])
@jwt_required()
@admin_required
def register():
    data = request.json
    required_fields = ['username', 'password', 'full_name', 'email', 'phone']
    if not all(data.get(f) for f in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    if User.query.filter((User.username == data['username']) | (User.email == data['email']) | (User.phone == data['phone'])).first():
        return jsonify({'error': 'User already exists'}), 409

    user = User(
        username=data['username'],
        full_name=data['full_name'],
        email=data['email'],
        phone=data['phone']
    )
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()
    return jsonify({'message': 'User registered successfully'}), 201


@bp.route('/login', methods=['POST'])
def login():
    data = request.json
    if not data or not data.get('username') or not data.get('password'):
        return jsonify({'error': 'Missing credentials'}), 400

    user = User.query.filter_by(username=data['username']).first()
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid username or password'}), 401

    token = create_access_token(identity=str(user.id))
    log_action(user.id, "Вход в систему")
    return jsonify({
        'access_token': token,
        'role': user.role}), 200


@bp.route('/profile', methods=['GET', 'PATCH'])
@jwt_required()
def profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if request.method == 'GET':
        return jsonify({
            'id': user.id,
            'username': user.username,
            'full_name': user.full_name,
            'email': user.email,
            'phone': user.phone,
            'role': user.role
        })

    # PATCH (обновление)
    data = request.json
    user.full_name = data.get('full_name', user.full_name)
    user.email = data.get('email', user.email)
    user.phone = data.get('phone', user.phone)
    db.session.commit()
    return jsonify({'message': 'Profile updated'})


@bp.route('/users', methods=['GET'])
@jwt_required()
def get_users():
    users = User.query.all()
    return jsonify([
        {
            'id': u.id,
            'full_name': u.full_name,
            'email': u.email,
            'phone': u.phone
        } for u in users
    ])

def get_current_user():
    user_id = get_jwt_identity()
    return User.query.get(user_id)


@bp.route('/users/<int:user_id>', methods=['DELETE'])
@jwt_required()
@admin_required
def delete_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'Пользователь не найден'}), 404

    db.session.delete(user)
    db.session.commit()
    log_action(get_jwt_identity(), f"Удаление пользователя {user.full_name}")
    return jsonify({'message': 'Пользователь удалён'}), 200
