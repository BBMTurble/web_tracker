from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from models import Supplier
from database import db

bp = Blueprint("suppliers", __name__, url_prefix="/suppliers")

@bp.route("/", methods=["GET"])
@jwt_required()
def get_suppliers():
    suppliers = Supplier.query.all()
    return jsonify([{
        "id": s.id,
        "name": s.name,
        "email": s.email,
        "inn": s.inn
    } for s in suppliers])

@bp.route("/", methods=["POST"])
@jwt_required()
def add_supplier():
    data = request.json

    supplier = Supplier(name=data['name'], email=data.get('email'), inn=data.get('inn'))
    db.session.add(supplier)
    db.session.commit()
    return jsonify({"message": "Добавлен"}), 201

@bp.route("/<int:supplier_id>", methods=["DELETE"])
def delete_supplier(supplier_id):
    supplier = Supplier.query.get_or_404(supplier_id)
    db.session.delete(supplier)
    db.session.commit()
    return jsonify({"message": "Удалён"}), 200

@bp.route("/<int:supplier_id>", methods=["PUT"])
def update_supplier(supplier_id):
    data = request.json
    supplier = Supplier.query.get_or_404(supplier_id)
    supplier.name = data.get('name', supplier.name)
    supplier.email = data.get('email', supplier.email)
    supplier.inn = data.get('inn', supplier.inn)
    db.session.commit()
    return jsonify({"message": "Обновлено"}), 200

