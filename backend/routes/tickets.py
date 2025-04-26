from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Ticket, User
from database import db
import os

bp = Blueprint('tickets', __name__, url_prefix='/tickets')

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@bp.route('', methods=['GET'])
@jwt_required()
def get_tickets():
    tickets = Ticket.query.all()
    result = []
    for t in tickets:
        result.append({
            'id': t.id,
            'client': t.client,
            'description': t.description,
            'priority': t.priority,
            'status': t.status,
            'created_at': t.created_at.strftime('%Y-%m-%d %H:%M'),
            'created_by': t.user.username if t.user else None
        })
    return jsonify(result)

@bp.route('', methods=['POST'])
@jwt_required()
def create_ticket():
    client = request.form.get('client')
    description = request.form.get('description')
    priority = request.form.get('priority')
    status = request.form.get('status')

    # Если тебе нужно получить загруженные файлы:
    raw_file = request.files.get('raw_file')      # вложение необработанной заявки
    formal_file = request.files.get('formal_file') # формализованная заявка Excel

    if raw_file:
        raw_path = os.path.join(UPLOAD_FOLDER, raw_file.filename)
        raw_file.save(raw_path)

    if formal_file:
        formal_path = os.path.join(UPLOAD_FOLDER, formal_file.filename)
        formal_file.save(formal_path)

    # Пока что файлы мы не сохраняем на диск (сделаем позже)

    if not client or not description:
        return {"error": "Данные заявки неполные"}, 400

    user_id = int(get_jwt_identity())

    new_ticket = Ticket(
        client=client,
        description=description,
        priority=priority,
        status=status,
        user_id=user_id
    )

    db.session.add(new_ticket)
    db.session.commit()

    return {"message": "Заявка создана", "ticket_id": new_ticket.id}, 201

@bp.route('/<int:ticket_id>', methods=['DELETE'])
@jwt_required()
def delete_ticket(ticket_id):
    ticket = Ticket.query.get(ticket_id)
    if not ticket:
        return {"error": "Заявка не найдена"}, 404
    db.session.delete(ticket)
    db.session.commit()
    return {"message": "Заявка удалена"}, 200

@bp.route('/<int:ticket_id>', methods=['GET'])
@jwt_required()
def get_ticket(ticket_id):
    ticket = Ticket.query.get(ticket_id)
    if not ticket:
        return {"error": "Заявка не найдена"}, 404

    return {
        "id": ticket.id,
        "client": ticket.client,
        "description": ticket.description,
        "priority": ticket.priority,
        "status": ticket.status,
        "created_at": ticket.created_at.strftime('%Y-%m-%d %H:%M'),
        "created_by": ticket.user.username if ticket.user else None
    }, 200

