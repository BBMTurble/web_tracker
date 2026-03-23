from flask import Blueprint
from flask_jwt_extended import jwt_required
from models import Log
from routes.auth import get_current_user

bp = Blueprint("logs", __name__, url_prefix="/logs")

@bp.route("", methods=["GET"])
@jwt_required()
def get_logs():
    current_user = get_current_user()
    if current_user.role != "admin":
        return {"error": "Доступ запрещен"}, 403

    logs = Log.query.order_by(Log.timestamp.desc()).limit(100).all()
    return [
        {
            "id": log.id,
            "user": log.user.full_name,
            "action": log.action,
            "timestamp": log.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        }
        for log in logs
    ]
