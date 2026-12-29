# Excerpt from VisionAI (websocket.py, lines 1-80)
import json
import logging
import asyncio
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.services.yolo_service import yolo_service
from app.utils.image_processing import decode_base64_image, decode_image_bytes

router = APIRouter(tags=["WebSocket"])
logger = logging.getLogger(__name__)


@router.websocket("/ws")
async def websocket_detection_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for real-time video stream detection.
    Client sends raw base64 frame string or JSON {"image": "...", "conf": 0.45, "iou": 0.45}.
    Server responds immediately with JSON object detection payload.
    """
    await websocket.accept()
    logger.info("WebSocket client connected to /ws stream.")

    try:
        while True:
            # Receive text or JSON data from client
            message = await websocket.receive_text()

            try:
                conf = None
                iou = None

                if message.startswith("{"):
                    payload = json.loads(message)
                    base64_str = payload.get("image", "")
                    conf = payload.get("conf", None)
                    iou = payload.get("iou", None)
                else:
                    base64_str = message

                if not base64_str:
                    continue

                # Decode frame
                img = decode_base64_image(base64_str)

                # Run YOLO inference
                detections, latency, w, h = yolo_service.predict(
                    image=img,
                    conf_threshold=conf,
                    iou_threshold=iou
                )

                fps_est = round(1000.0 / max(latency, 1.0), 1)

                response_data = {
                    "success": True,
                    "model_used": yolo_service.model_name,
                    "inference_time_ms": latency,
                    "fps_estimate": fps_est,
                    "image_width": w,
                    "image_height": h,
                    "count": len(detections),
                    "objects": [obj.model_dump() for obj in detections]
                }

                await websocket.send_text(json.dumps(response_data))

            except Exception as frame_err:
                logger.warning(f"WebSocket frame processing error: {frame_err}")
                await websocket.send_text(json.dumps({
                    "success": False,
                    "error": str(frame_err),
                    "objects": []
                }))

    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected.")
    except Exception as e:
        logger.error(f"WebSocket session exception: {e}")
        try:
            await websocket.close()
