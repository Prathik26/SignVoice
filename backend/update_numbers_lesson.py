from pymongo import MongoClient
from datetime import datetime, timezone

def update_numbers():
    client = MongoClient("mongodb://localhost:27017")
    db = client["signvoice"]

    lesson = db.lessons.find_one({"title": "Numbers"})
    if not lesson:
        print("Numbers lesson not found!")
        return

    items = lesson.get("items", [])
    labels = [str(i.get("label", "")).strip() for i in items]
    
    if "10" in labels:
        lesson_desc = "Learn how to sign numbers from 1 to 10."
    elif "5" in labels:
        lesson_desc = "Learn how to sign numbers from 1 to 5."
    else:
        lesson_desc = "Learn how to sign basic numbers in sign language."

    item_descriptions = {
        "0": "Form an 'O' shape with your fingers and thumb, touching the tips together with your palm facing outward.",
        "1": "Extend your index finger straight up with your palm facing inward toward your body. Keep your other fingers curled into your palm with your thumb holding them.",
        "2": "Extend your index and middle fingers straight up in a 'V' shape with your palm facing inward toward your body. Keep your ring and pinky fingers folded into your palm with your thumb holding them.",
        "3": "Extend your thumb, index finger, and middle finger with your palm facing inward toward your body. Fold your ring finger and pinky into your palm.",
        "4": "Extend four fingers (index, middle, ring, pinky) straight up and spread slightly apart, with your thumb folded across your palm and your palm facing inward toward your body.",
        "5": "Extend all five fingers straight up and spread apart, with your palm facing inward toward your body.",
        "6": "Touch the tip of your thumb to the tip of your pinky finger, keeping your index, middle, and ring fingers extended straight up. Palm faces outward.",
        "7": "Touch the tip of your thumb to the tip of your ring finger, keeping your index, middle, and pinky fingers extended straight up. Palm faces outward.",
        "8": "Touch the tip of your thumb to the tip of your middle finger, keeping your index, ring, and pinky fingers extended straight up. Palm faces outward.",
        "9": "Touch the tip of your thumb to the tip of your index finger to form a circle, keeping your middle, ring, and pinky fingers extended straight up. Palm faces outward.",
        "10": "Make a fist with your thumb pointing straight up (like a thumbs up), with your palm facing to the side, and give a slight shake or twist of your wrist.",
    }

    updated_items = []
    for item in items:
        lbl = str(item.get("label", "")).strip()
        if lbl in item_descriptions:
            item["description"] = item_descriptions[lbl]
        updated_items.append(item)

    result = db.lessons.update_one(
        {"_id": lesson["_id"]},
        {
            "$set": {
                "description": lesson_desc,
                "items": updated_items,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )

    print(f"Updated lesson successfully! Modified count: {result.modified_count}")

    # Verify update
    updated_lesson = db.lessons.find_one({"_id": lesson["_id"]})
    print("Lesson Title:", updated_lesson.get("title"))
    print("Lesson Description:", updated_lesson.get("description"))
    print("Items:")
    for it in updated_lesson.get("items", []):
        print(f"  {it.get('label')}: {it.get('description')}")

if __name__ == "__main__":
    update_numbers()
