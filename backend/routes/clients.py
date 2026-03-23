from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from models import Client

bp = Blueprint('clients', __name__, url_prefix='/clients')

@bp.route('', methods=['GET'])
@jwt_required()
def get_clients():
    clients = Client.query.all()
    return jsonify([
        {"id": c.id, "name": c.name, "phone": c.phone}
        for c in clients
    ])
