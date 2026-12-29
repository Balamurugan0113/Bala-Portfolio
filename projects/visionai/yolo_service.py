# Excerpt from VisionAI (yolo_service.py, lines 53-134)
    def predict(
        self,
        image: np.ndarray,
        conf_threshold: float = None,
        iou_threshold: float = None
    ) -> Tuple[List[ObjectDetection], float, int, int]:
        """
        Runs object detection on an BGR or RGB image NumPy array.
        Returns:
            (list of ObjectDetection, inference_time_ms, image_width, image_height)
        """
        if self.model is None:
            self._init_model()
            if self.model is None:
                raise RuntimeError("YOLO model is not initialized.")

        conf = conf_threshold if conf_threshold is not None else settings.DEFAULT_CONF_THRESHOLD
        iou = iou_threshold if iou_threshold is not None else settings.DEFAULT_IOU_THRESHOLD

        h, w = image.shape[:2]

        start_time = time.perf_counter()
        
        # Perform prediction using Ultralytics YOLO
        results = self.model.predict(
            source=image,
            conf=conf,
            iou=iou,
            device=self.device,
            verbose=False,
            imgsz=min(max(w, h), 640)
        )
        
        inference_time_ms = (time.perf_counter() - start_time) * 1000.0

        detections: List[ObjectDetection] = []

        if len(results) > 0 and len(results[0].boxes) > 0:
            result = results[0]
            boxes = result.boxes

            for idx, box in enumerate(boxes):
                cls_id = int(box.cls[0].item())
                confidence = float(box.conf[0].item())
                cls_name = result.names.get(cls_id, f"object_{cls_id}")

                # Bounding box in [x1, y1, x2, y2] pixel format
                xyxy = box.xyxy[0].cpu().numpy()
                x1, y1, x2, y2 = float(xyxy[0]), float(xyxy[1]), float(xyxy[2]), float(xyxy[3])
                
                box_w = x2 - x1
                box_h = y2 - y1

                # Pixel coordinates [x, y, w, h]
                pixel_box = [round(x1, 2), round(y1, 2), round(box_w, 2), round(box_h, 2)]

                # Normalized coordinates [x, y, w, h] (0.0 to 1.0 relative to image dimension)
                norm_box = [
                    round(x1 / w, 4) if w > 0 else 0,
                    round(y1 / h, 4) if h > 0 else 0,
                    round(box_w / w, 4) if w > 0 else 0,
                    round(box_h / h, 4) if h > 0 else 0
                ]

                # Fetch rich metadata from MetadataService
                meta = metadata_service.get_info(cls_id, cls_name)

                detections.append(
                    ObjectDetection(
                        id=idx,
                        class_id=cls_id,
                        name=cls_name,
                        display_name=meta["display_name"],
                        confidence=round(confidence, 4),
                        category=meta["category"],
                        description=meta["description"],
                        box=pixel_box,
                        normalized_box=norm_box
                    )
                )

        return detections, round(inference_time_ms, 2), w, h
