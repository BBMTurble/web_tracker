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
            'equipment': t.equipment,
            'win': t.win,
            'description': t.description,
            'priority': t.priority,
            'status': t.status,
            'created_at': t.created_at.strftime('%Y-%m-%d %H:%M'),
            'created_by': t.user.username if t.user else None,
            'raw_file_path': t.raw_file_path,
            'formal_file_path': t.formal_file_path
        })
    return jsonify(result)

@bp.route('', methods=['POST'])
@jwt_required()
def create_ticket():
    client = request.form.get('client')
    equipment = request.form.get("equipment")
    win = request.form.get("win")
    description = request.form.get('description')
    priority = request.form.get('priority')
    status = request.form.get('status')

    raw_file = request.files.get('raw_file')
    formal_file = request.files.get('formal_file')

    user_id = int(get_jwt_identity())

    raw_path = None
    formal_path = None

    if raw_file:
        raw_filename = f"raw_{raw_file.filename}"
        raw_full_path = os.path.join(UPLOAD_FOLDER, raw_filename)
        raw_file.save(raw_full_path)
        raw_path = raw_full_path

    if formal_file:
        formal_filename = f"formal_{formal_file.filename}"
        formal_full_path = os.path.join(UPLOAD_FOLDER, formal_filename)
        formal_file.save(formal_full_path)
        formal_path = formal_full_path

    new_ticket = Ticket(
        client=client,
        equipment=equipment,
        win=win,
        description=description,
        priority=priority,
        status=status,
        user_id=user_id,
        raw_file_path=raw_path,
        formal_file_path=formal_path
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
        "equipment": ticket.equipment,
        "win": ticket.win,
        "description": ticket.description,
        "priority": ticket.priority,
        "status": ticket.status,
        "created_at": ticket.created_at.strftime('%Y-%m-%d %H:%M'),
        "created_by": ticket.user.username if ticket.user else None,
        "raw_file_path": ticket.raw_file_path,
        "formal_file_path": ticket.formal_file_path
    }, 200

@bp.route('/<int:ticket_id>', methods=['PUT'])
@jwt_required()
def update_ticket(ticket_id):
    ticket = Ticket.query.get(ticket_id)
    if not ticket:
        return {"error": "Заявка не найдена"}, 404

    client = request.form.get("client")
    equipment = request.form.get("equipment")
    win = request.form.get("win")
    description = request.form.get("description")
    priority = request.form.get("priority")
    status = request.form.get("status")

    if client: ticket.client = client
    if equipment: ticket.equipment = equipment
    if win: ticket.win = win
    if description: ticket.description = description
    if priority: ticket.priority = priority
    if status: ticket.status = status

    raw_file = request.files.get("raw_file")
    formal_file = request.files.get("formal_file")

    UPLOAD_FOLDER = "uploads"

    if raw_file:
        raw_filename = f"raw_updated_{raw_file.filename}"
        raw_path = os.path.join(UPLOAD_FOLDER, raw_filename)
        raw_file.save(raw_path)
        ticket.raw_file_path = raw_path

    if formal_file:
        formal_filename = f"formal_updated_{formal_file.filename}"
        formal_path = os.path.join(UPLOAD_FOLDER, formal_filename)
        formal_file.save(formal_path)
        ticket.formal_file_path = formal_path

    db.session.commit()

    return {"message": "Заявка обновлена"}, 200


