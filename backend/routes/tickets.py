from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Ticket, Attachment, SparePartOrder, Client
from database import db
import os
from openpyxl import load_workbook
import json
from datetime import datetime
from routes.auth_utils import admin_required, log_action


bp = Blueprint('tickets', __name__, url_prefix='/tickets')

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@bp.route('', methods=['GET'])
@jwt_required()
def get_tickets():
    archived = request.args.get("archived")
    if archived == "true":
        tickets = Ticket.query.filter_by(is_archived=True).all()
    else:
        tickets = Ticket.query.filter_by(is_archived=False).all()
    result = []
    for t in tickets:
        result.append({
            'id': t.id,
            'client': {
                "id": t.client.id,
                "name": t.client.name,
                "phone": t.client.phone,
            } if t.client else None,
            'equipment': t.equipment,
            'vin': t.vin,
            'description': t.description,
            'priority': t.priority,
            'status': t.status,
            'created_at': t.created_at.strftime('%Y-%m-%d %H:%M'),
            'created_by': f"{t.user.full_name}" if t.user else None,
            'formal_file_path': t.formal_file_path,
            'attachments': [
                {'id': f.id, 'filename': f.filename, 'filepath': f.filepath}
                for f in t.attachments
            ],
            'is_archived': t.is_archived
        })
    return jsonify(result)

@bp.route('', methods=['POST'])
@jwt_required()
def create_ticket():
    client_name = request.form.get('client_name')
    client_phone = request.form.get('client_phone')

    client = Client.query.filter_by(name=client_name).first()
    print("client_name:", client_name)
    print("client_phone:", client_phone)

    if not client:
        if not client_phone:
            return {"error": "Номер телефона обязателен для нового клиента"}, 400
        client = Client(name=client_name, phone=client_phone)
        db.session.add(client)
        db.session.flush()
    equipment = request.form.get("equipment")
    vin = request.form.get("vin")
    description = request.form.get('description')
    priority = request.form.get('priority')
    status = request.form.get('status')

    raw_files = request.files.getlist('raw_files')
    formal_file = request.files.get('formal_file')

    user_id = int(get_jwt_identity())

    new_ticket = Ticket(
        client_id=client.id,
        equipment=equipment,
        vin=vin,
        description=description,
        priority=priority,
        status=status,
        user_id=user_id,
    )


    db.session.add(new_ticket)

    db.session.flush()

    ticket_folder = os.path.join(UPLOAD_FOLDER, str(new_ticket.id))
    os.makedirs(ticket_folder, exist_ok=True)

    for file in raw_files:
        if file:
            path = os.path.join(ticket_folder, file.filename)
            file.save(path)
            attachment = Attachment(ticket_id=new_ticket.id, filename=file.filename, filepath=path)
            db.session.add(attachment)

    if formal_file:
        formal_path = os.path.join(ticket_folder, formal_file.filename)
        formal_file.save(formal_path)
        new_ticket.formal_file_path = formal_path

    db.session.commit()
    log_action(get_jwt_identity(), f"Создание заявки №{new_ticket.id}")
    return {"message": "Заявка создана", "ticket_id": new_ticket.id}, 201

@bp.route('/<int:ticket_id>', methods=['DELETE'])
@jwt_required()
def delete_ticket(ticket_id):
    ticket = Ticket.query.get(ticket_id)
    if not ticket:
        return {"error": "Заявка не найдена"}, 404
    ticket.is_archived = True
    db.session.commit()
    log_action(get_jwt_identity(), f"Удаление заявки №{ticket_id}")
    return {"message": "Заявка удалена"}, 200

@bp.route('/<int:ticket_id>', methods=['GET'])
@jwt_required()
def get_ticket(ticket_id):
    ticket = Ticket.query.get(ticket_id)
    if not ticket:
        return {"error": "Заявка не найдена"}, 404

    return {
        "id": ticket.id,
        'client': {
            "id": ticket.client.id,
            "name": ticket.client.name,
            "phone": ticket.client.phone,
        } if ticket.client else None,

        "equipment": ticket.equipment,
        "vin": ticket.vin,
        "description": ticket.description,
        "priority": ticket.priority,
        "status": ticket.status,
        "created_at": ticket.created_at.strftime('%Y-%m-%d %H:%M'),
        "created_by": ticket.user.username if ticket.user else None,
        "formal_file_path": ticket.formal_file_path,
        "attachments": [
            {'id': f.id, 'filename': f.filename, 'filepath': f.filepath}
            for f in ticket.attachments if f.type == "raw"
        ],
        'confirm_attachments': [
            {'id': f.id, 'filename': f.filename, 'filepath': f.filepath}
            for f in ticket.attachments if f.type == "confirm"
        ],
        "delivery_required": ticket.delivery_required,
        "spare_parts": [
            {
                "id": p.id,
                "line_number": p.line_number,
                "name": p.name,
                "article": p.article,
                "quantity": p.quantity,
                "supplier_id": p.supplier_id,
                "supplier": p.supplier.name if p.supplier else "",
                "estimated_date": p.estimated_date.strftime('%Y-%m-%d') if p.estimated_date else None,
                "delivered": p.delivered
            }
            for p in ticket.spare_parts
        ],


    }, 200

@bp.route('/<int:ticket_id>', methods=['PUT'])
@jwt_required()
def update_ticket(ticket_id):
    ticket = Ticket.query.get(ticket_id)
    ticket_folder = os.path.join(UPLOAD_FOLDER, str(ticket_id))
    os.makedirs(ticket_folder, exist_ok=True)

    if not ticket:
        return {"error": "Заявка не найдена"}, 404

    data = request.form

    client_name = data.get('client')
    phone = data.get('phone')

    if client_name:
        client_obj = Client.query.filter_by(name=client_name).first()
        if not client_obj:
            if not phone:
                return {"error": "Для нового клиента необходимо указать телефон"}, 400
            client_obj = Client(name=client_name, phone=phone)
            db.session.add(client_obj)
            db.session.flush()
        ticket.client_id = client_obj.id
    if 'equipment' in data: ticket.equipment = data['equipment']
    if 'vin' in data: ticket.vin = data['vin']
    if 'description' in data: ticket.description = data['description']
    if 'priority' in data: ticket.priority = data['priority']
    if 'status' in data: ticket.status = data['status']
    ticket.delivery_required = data.get("delivery_required") == "true"

    raw_files = request.files.getlist("raw_files")
    formal_file = request.files.get("formal_file")
    confirm_files = request.files.getlist("confirm_files")

    delete_formal = data.get("delete_formal") == "true"

    for file in raw_files:
        if file:
            path = os.path.join(ticket_folder, file.filename)
            file.save(path)
            attachment = Attachment(ticket_id=ticket.id, filename=file.filename, filepath=path, type="raw")
            db.session.add(attachment)
    
    for file in confirm_files:
        if file:
            path = os.path.join(ticket_folder, file.filename)
            file.save(path)
            attachment = Attachment(ticket_id=ticket.id, filename=file.filename, filepath=path, type="confirm")
            db.session.add(attachment)


    if delete_formal and ticket.formal_file_path and os.path.exists(ticket.formal_file_path):
        try:
            os.remove(ticket.formal_file_path)
        except Exception:
            pass
        ticket.formal_file_path = None

    if formal_file:
        formal_path = os.path.join(ticket_folder, formal_file.filename)
        formal_file.save(formal_path)
        ticket.formal_file_path = formal_path

        SparePartOrder.query.filter_by(ticket_id=ticket.id).delete()

        wb = load_workbook(filename=formal_path, data_only=True)
        sheet = wb.active

        SparePartOrder.query.filter_by(ticket_id=ticket.id).delete()
        
        empty_rows = 0
        for row in sheet.iter_rows(min_row=16, max_col=5):
            line_number = row[1].value
            name = row[2].value
            article = row[3].value
            quantity = row[4].value

            if not (line_number and name and article and quantity):
                empty_rows += 1
                if empty_rows >= 5:
                    break
                continue

            empty_rows = 0

            order = SparePartOrder(
                ticket_id=ticket.id,
                line_number=int(line_number),
                name=str(name),
                article=str(article),
                quantity=int(quantity)
            )
            db.session.add(order)
    
    
    
    parts_json = data.get("parts")
    if parts_json:
        try:
            parts = json.loads(parts_json)
            for part in parts:
                db_part = SparePartOrder.query.get(part["id"])
                if db_part:
                    db_part.supplier_id = part.get("supplier")
                    db_part.estimated_date = (
                        datetime.strptime(part["estimated_date"], "%Y-%m-%d").date()
                        if part.get("estimated_date")
                        else None
                    )
                    db_part.delivered = part.get("delivered", False)
        except Exception as e:
            print("Ошибка при обновлении запчастей:", e)
    db.session.commit()

    return {"message": "Заявка обновлена"}, 200

@bp.route('/<int:ticket_id>/files/<string:file_type>', methods=['DELETE'])
@jwt_required()
def delete_ticket_file(ticket_id, file_type):
    ticket = Ticket.query.get_or_404(ticket_id)

    if file_type == "formal":
        if ticket.formal_file_path and os.path.exists(ticket.formal_file_path):
            try:
                os.remove(ticket.formal_file_path)
            except Exception:
                pass
            ticket.formal_file_path = None
    else:
        return jsonify({"error": "invalid file type"}), 400

    db.session.commit()
    return jsonify({"message": "file deleted"}), 200

@bp.route('/attachments/<int:attachment_id>', methods=['DELETE'])
@jwt_required()
def delete_attachment(attachment_id):
    attachment = Attachment.query.get_or_404(attachment_id)

    try:
        if os.path.exists(attachment.filepath):
            os.remove(attachment.filepath)

        db.session.delete(attachment)
        db.session.commit()
        return jsonify({"message": "Attachment deleted"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@bp.route('/my', methods=['GET'])
@jwt_required()
def get_my_tickets():
    user_id = int(get_jwt_identity())
    tickets = Ticket.query.filter_by(user_id=user_id).all()
    result = []
    for t in tickets:
        result.append({
            'id': t.id,
            'client': {
                "id": t.client.id,
                "name": t.client.name,
                "phone": t.client.phone,
            } if t.client else None,
            'equipment': t.equipment,
            'vin': t.vin,
            'description': t.description,
            'priority': t.priority,
            'status': t.status,
            'created_at': t.created_at.strftime('%Y-%m-%d %H:%M'),
            'created_by': f"{t.user.full_name}" if t.user else None,
            'formal_file_path': t.formal_file_path,
            'attachments': [
                {'id': f.id, 'filename': f.filename, 'filepath': f.filepath}
                for f in t.attachments
            ],
            'is_archived': t.is_archived
        })
    return jsonify(result)

@bp.route('/archived', methods=['GET'])
@jwt_required()
def get_archived_tickets():
    tickets = Ticket.query.filter_by(is_archived=True).all()
    result = []
    for t in tickets:
        result.append({
            'id': t.id,
            'client': {
                "id": t.client.id,
                "name": t.client.name,
                "phone": t.client.phone,
            } if t.client else None,
            'equipment': t.equipment,
            'vin': t.vin,
            'description': t.description,
            'priority': t.priority,
            'status': t.status,
            'created_at': t.created_at.strftime('%Y-%m-%d %H:%M'),
            'created_by': f"{t.user.full_name}" if t.user else None,
            'formal_file_path': t.formal_file_path,
            'is_archived': t.is_archived
        })
    return jsonify(result)

@bp.route('/<int:ticket_id>/restore', methods=['POST'])
@jwt_required()
def restore_ticket(ticket_id):
    ticket = Ticket.query.get(ticket_id)
    if not ticket or not ticket.is_archived:
        return {"error": "Заявка не найдена или не в архиве"}, 404
    ticket.is_archived = False
    db.session.commit()
    return {"message": "Заявка восстановлена"}, 200

@bp.route('/<int:ticket_id>/hard_delete', methods=['DELETE'])
@jwt_required()
@admin_required
def hard_delete_ticket(ticket_id):
    ticket = Ticket.query.get(ticket_id)
    if not ticket or not ticket.is_archived:
        return {"error": "Заявка не найдена или не в архиве"}, 404

    # Удаляем все вложения
    for f in ticket.attachments:
        if os.path.exists(f.filepath):
            try:
                os.remove(f.filepath)
            except Exception:
                pass
        db.session.delete(f)

    # Удаляем формализованный файл
    if ticket.formal_file_path and os.path.exists(ticket.formal_file_path):
        try:
            os.remove(ticket.formal_file_path)
        except Exception:
            pass

    # Удаляем саму заявку
    db.session.delete(ticket)
    db.session.commit()

    return {"message": "Заявка полностью удалена"}, 200

