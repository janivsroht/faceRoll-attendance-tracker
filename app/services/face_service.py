import numpy as np
from deepface import DeepFace
import tempfile
import os

MODEL_NAME = "ArcFace"
DETECTOR = "mtcnn"
THRESHOLD = 0.55


def get_embedding_from_bytes(image_bytes: bytes) -> list | None:
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
        tmp.write(image_bytes)
        tmp_path = tmp.name

    try:
        result = DeepFace.represent(
            img_path=tmp_path,
            model_name=MODEL_NAME,
            detector_backend=DETECTOR,
            enforce_detection=True
        )
        return result[0]["embedding"]

    except ValueError:
        return None

    finally:
        os.unlink(tmp_path)


def get_all_embeddings_from_image(image_bytes: bytes) -> list:
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
        tmp.write(image_bytes)
        tmp_path = tmp.name

    try:
        results = DeepFace.represent(
            img_path=tmp_path,
            model_name=MODEL_NAME,
            detector_backend=DETECTOR,
            enforce_detection=False
        )
        return [r["embedding"] for r in results]

    except Exception:
        return []

    finally:
        os.unlink(tmp_path)


def cosine_similarity(vec1: list, vec2: list) -> float:
    a = np.array(vec1)
    b = np.array(vec2)
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))


def find_matching_student(
    face_embeddings: list,
    all_embeddings: list[dict]
) -> dict | None:
    """
    all_embeddings is now a list of:
    {"student_id": ..., "embedding": [...]}
    — one entry per embedding (multiple entries per student possible)
    We take the best score across ALL embeddings for each student.
    """
    # Group best score per student
    student_best_scores = {}

    for record in all_embeddings:
        score = cosine_similarity(face_embeddings, record["embedding"])
        sid = record["student_id"]

        print(f"  Student ID {sid} → similarity: {score:.4f}")

        if sid not in student_best_scores or score > student_best_scores[sid]:
            student_best_scores[sid] = score

    if not student_best_scores:
        return None

    # Find overall best student
    best_student_id = max(student_best_scores, key=student_best_scores.get)
    best_score = student_best_scores[best_student_id]

    print(f"  Best score: {best_score:.4f} | Threshold: {THRESHOLD}")

    if best_score >= THRESHOLD:
        return {"student_id": best_student_id, "confidence": best_score}

    return None