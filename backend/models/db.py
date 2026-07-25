"""
Lightweight JSON file-based database (no MongoDB required).
Stores data in backend/data/*.json files.
Drop-in replacement for PyMongo — same get_collection() interface.
"""

import os
import json
import uuid
import threading
from datetime import datetime

if os.environ.get("VERCEL"):
    DATA_DIR = "/tmp/data"
else:
    DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
os.makedirs(DATA_DIR, exist_ok=True)

_locks: dict[str, threading.Lock] = {}


def _get_lock(name: str) -> threading.Lock:
    if name not in _locks:
        _locks[name] = threading.Lock()
    return _locks[name]


class JsonCollection:
    """Mimics a minimal PyMongo Collection interface."""

    def __init__(self, name: str):
        self.name = name
        self.path = os.path.join(DATA_DIR, f"{name}.json")
        self._lock = _get_lock(name)

    # ── Internal helpers ──────────────────────────────────────────────────────

    def _read(self) -> list[dict]:
        if not os.path.exists(self.path):
            return []
        with open(self.path, "r", encoding="utf-8") as f:
            try:
                return json.load(f)
            except json.JSONDecodeError:
                return []

    def _write(self, docs: list[dict]) -> None:
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(docs, f, default=_json_serial, indent=2)

    # ── Public API (mirrors PyMongo) ──────────────────────────────────────────

    def insert_one(self, doc: dict):
        with self._lock:
            docs = self._read()
            doc["_id"] = str(uuid.uuid4())
            docs.append(doc)
            self._write(docs)

        class Result:
            inserted_id = doc["_id"]
        return Result()

    def find_one(self, query: dict) -> dict | None:
        docs = self._read()
        for doc in docs:
            if _matches(doc, query):
                return _copy(doc)
        return None

    def find(self, query: dict = None):
        docs = self._read()
        results = [_copy(d) for d in docs if _matches(d, query or {})]
        return _Cursor(results)

    def update_one(self, query: dict, update: dict) -> None:
        with self._lock:
            docs = self._read()
            for doc in docs:
                if _matches(doc, query):
                    if "$set" in update:
                        doc.update(update["$set"])
                    if "$push" in update:
                        for key, val in update["$push"].items():
                            doc.setdefault(key, []).append(val)
                    break
            self._write(docs)


class _Cursor:
    def __init__(self, docs: list[dict]):
        self._docs = docs

    def sort(self, key: str, direction: int = -1):
        reverse = direction == -1
        self._docs.sort(key=lambda d: d.get(key) or "", reverse=reverse)
        return self

    def __iter__(self):
        return iter(self._docs)


def _matches(doc: dict, query: dict) -> bool:
    for key, val in query.items():
        if key == "_id":
            if doc.get("_id") != str(val):
                return False
        elif doc.get(key) != val:
            return False
    return True


def _copy(doc: dict) -> dict:
    import copy
    return copy.deepcopy(doc)


def _json_serial(obj):
    """Fallback serializer — datetime objects are now stored as ISO strings before insert,
    so this should rarely be hit. Kept as a safety net."""
    if isinstance(obj, datetime):
        return obj.isoformat()
    raise TypeError(f"Type {type(obj)} not serializable")


# ── Public interface ───────────────────────────────────────────────────────────

_collections: dict[str, JsonCollection] = {}


def get_collection(name: str) -> JsonCollection:
    if name not in _collections:
        _collections[name] = JsonCollection(name)
    return _collections[name]


def get_db():
    """Compatibility shim — not needed for JSON store."""
    return None
