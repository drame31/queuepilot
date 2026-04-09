import json
from typing import Dict, List
from fastapi import WebSocket


class ConnectionManager:
    """Manages WebSocket connections grouped by business slug."""

    def __init__(self):
        # business_slug -> list of active connections
        self.active: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, business_slug: str):
        await websocket.accept()
        if business_slug not in self.active:
            self.active[business_slug] = []
        self.active[business_slug].append(websocket)

    def disconnect(self, websocket: WebSocket, business_slug: str):
        if business_slug in self.active:
            self.active[business_slug] = [
                ws for ws in self.active[business_slug] if ws != websocket
            ]

    async def broadcast(self, business_slug: str, payload: dict):
        """Send a JSON payload to all clients watching a specific business."""
        connections = self.active.get(business_slug, [])
        dead = []
        for ws in connections:
            try:
                await ws.send_text(json.dumps(payload))
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws, business_slug)


manager = ConnectionManager()
