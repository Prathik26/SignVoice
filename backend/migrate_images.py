"""One-off migration: image_url -> image_id, add item _ids and updated_at.

Dry run (default, writes nothing):   python migrate_images.py
Apply the changes:                   python migrate_images.py --apply

Skip this entirely if your lessons are only test data: delete them in Compass
(db.lessons.deleteMany({})) and re-create them in the admin panel.
"""
import re
import sys
from bson import ObjectId
from db import db

APPLY = "--apply" in sys.argv
ID_RE = re.compile(r"/images?/([0-9a-fA-F]{24})")


def to_id(url):
    m = ID_RE.search(url or "")
    return m.group(1) if m else ""


for lesson in db.lessons.find():
    unconverted = []

    url = lesson.get("image_url", "")
    image_id = lesson.get("image_id") or to_id(url)
    if url and not image_id:
        unconverted.append(url)

    items = lesson.get("items", [])
    for item in items:
        iu = item.get("image_url", "")
        item["image_id"] = item.get("image_id") or to_id(iu)
        if iu and not item["image_id"]:
            unconverted.append(iu)
        item.pop("image_url", None)
        if not item.get("_id"):
            item["_id"] = ObjectId()

    print(f"{lesson['title']!r} -> cover image_id={image_id or '-'} | "
          f"items={len(items)} | unconverted external links: {unconverted or 'none'}")

    if APPLY:
        db.lessons.update_one(
            {"_id": lesson["_id"]},
            {
                "$set": {
                    "image_id": image_id,
                    "items": items,
                    "updated_at": lesson.get("updated_at") or lesson.get("created_at"),
                },
                "$unset": {"image_url": ""},
            },
        )

print("Applied." if APPLY else "Dry run only. Re-run with --apply to write changes.")