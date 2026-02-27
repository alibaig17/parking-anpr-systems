import os
import re
import cv2
import numpy as np
from ultralytics import YOLO
from paddleocr import PaddleOCR

# ===============================
# MODEL PATH
# ===============================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "weights", "best.pt")

print("Loading YOLO model from:", MODEL_PATH)

yolo = YOLO(MODEL_PATH)

# ===============================
# OCR INITIALIZATION (CPU SAFE)
# ===============================

ocr = PaddleOCR(
    use_angle_cls=False,
    lang='en',
    show_log=False
)

# ===============================
# CONFIG
# ===============================

PLATE_CLASS_ID = None
MIN_OCR_SCORE = 0.40


# ===============================
# CLEAN PLATE TEXT
# ===============================

def clean_text(txt: str) -> str:
    if not txt:
        return ""

    s = txt.upper()
    s = re.sub(r"[^A-Z0-9]", "", s)

    if s.startswith("IND"):
        s = s[3:]
    if s.endswith("IND"):
        s = s[:-3]

    if len(s) < 6:
        return ""

    regex_list = [
        r'^[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{4}$',
        r'^[A-Z]{2}[0-9]{2}[A-Z]{1}[0-9]{4}$',
        r'^[A-Z]{2}[0-9]{2}[A-Z]{3}[0-9]{4}$',
        r'^BH[0-9]{2}[A-Z]{2}[0-9]{4}$',
        r'^[A-Z]{2}[0-9]{2}[0-9]{4}$',
        r'^[0-9]{2}BH[0-9]{4}[A-Z]{1}$',
    ]

    for rx in regex_list:
        if re.match(rx, s):
            return s

    return s


# ===============================
# UTILITY
# ===============================

def clamp(v, lo, hi):
    return max(lo, min(hi, v))


def crop_with_padding(img, bbox, pad_ratio=0.3):
    x1, y1, x2, y2 = bbox
    h, w = img.shape[:2]

    bw, bh = x2 - x1, y2 - y1
    pad_x = int(bw * pad_ratio)
    pad_y = int(bh * pad_ratio)

    x1 = clamp(x1 - pad_x, 0, w - 1)
    y1 = clamp(y1 - pad_y, 0, h - 1)
    x2 = clamp(x2 + pad_x, 0, w - 1)
    y2 = clamp(y2 + pad_y, 0, h - 1)

    return img[y1:y2, x1:x2]


def upscale_for_ocr(crop, target_width=420):
    if crop is None or crop.size == 0:
        return crop

    h, w = crop.shape[:2]
    if w >= target_width:
        return crop

    scale = target_width / max(w, 1)
    return cv2.resize(
        crop,
        (int(w * scale), int(h * scale)),
        interpolation=cv2.INTER_CUBIC
    )


# ===============================
# DETECTION
# ===============================

def detect_plate_boxes(img, conf=0.15, iou=0.45):
    detections = []

    results = yolo.predict(img, conf=conf, iou=iou, verbose=False)

    if not results:
        return detections

    r = results[0]
    if r.boxes is None:
        return detections

    for b in r.boxes:
        x1, y1, x2, y2 = map(int, b.xyxy[0].tolist())
        confidence = float(b.conf[0])
        cls_id = int(b.cls[0])

        if PLATE_CLASS_ID is not None and cls_id != PLATE_CLASS_ID:
            continue

        detections.append({
            "bbox": (x1, y1, x2, y2),
            "conf": confidence
        })

    detections.sort(key=lambda x: x["conf"], reverse=True)
    return detections


# ===============================
# OCR PIPELINE (FIXED FOR 2.7)
# ===============================

def run_paddle_on_crop(crop_bgr):
    if crop_bgr is None or crop_bgr.size == 0:
        return "", 0.0

    crop_bgr = upscale_for_ocr(crop_bgr)

    results = ocr.ocr(crop_bgr, cls=False)

    if not results or len(results) == 0:
        return "", 0.0

    best_text = ""
    best_score = 0.0

    # PaddleOCR 2.7 returns:
    # [
    #   [
    #       [[box_points]],
    #       ('TEXT', score)
    #   ]
    # ]

    for line in results[0]:
        if len(line) < 2:
            continue

        text = line[1][0]
        score = float(line[1][1])

        cleaned = clean_text(text)

        if cleaned and score > best_score:
            best_text = cleaned
            best_score = score

    return best_text, best_score


# ===============================
# MAIN FUNCTION
# ===============================

def detect_plate_from_image(image_path: str):
    img = cv2.imread(image_path)

    if img is None:
        return None, 0.0

    detections = detect_plate_boxes(img)

    if not detections:
        return None, 0.0

    best = detections[0]
    crop = crop_with_padding(img, best["bbox"])

    plate_text, plate_score = run_paddle_on_crop(crop)

    if not plate_text or plate_score < MIN_OCR_SCORE:
        return None, plate_score

    return plate_text, plate_score