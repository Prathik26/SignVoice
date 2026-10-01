import pymongo
import datetime
from pymongo import MongoClient

client = MongoClient()
db = client.signvoice

# Find the big combined lesson (which I renamed to 'Alphabets (A to Z)')
# If they stopped it before it ran, wait... the previous run_command finished with code 0!
# So the combined lesson is currently in the DB as 'Alphabets (A to Z)'
lesson_combined = db.lessons.find_one({'title': 'Alphabets (A to Z)'})

if lesson_combined:
    all_items = lesson_combined.get('items', [])
    
    # Split items back
    items_aj = all_items[0:10] if len(all_items) >= 10 else all_items
    items_kt = all_items[10:20] if len(all_items) >= 20 else []
    items_uz = all_items[20:] if len(all_items) > 20 else []
    
    # 1. Update the first lesson back to A-J
    db.lessons.update_one(
        {'_id': lesson_combined['_id']},
        {'$set': {
            'title': 'Alphabets (A to J)',
            'description': 'Learn the first 10 letters of the alphabet from A to J.',
            'items': items_aj
        }}
    )
    
    # 2. Recreate K-T
    db.lessons.insert_one({
        'title': 'Alphabets (K to T)',
        'description': 'Learn the next 10 letters of the alphabet from K to T.',
        'content': '',
        'image_url': '',
        'order': 1,
        'created_at': datetime.datetime.now(),
        'items': items_kt
    })
    
    # 3. Recreate U-Z
    db.lessons.insert_one({
        'title': 'Alphabets (U to Z)',
        'description': 'Learn the remaining letters of the alphabet from U to Z.',
        'content': '',
        'image_url': '',
        'order': 2,
        'created_at': datetime.datetime.now(),
        'items': items_uz
    })
    
    print("Successfully restored the lessons as subdivisions.")
else:
    print("Could not find the combined 'Alphabets (A to Z)' lesson.")
