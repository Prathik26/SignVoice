"""Create MongoDB indexes. Safe to run repeatedly.

Usage:
  python indexes.py            # run once from the command line
or call ensure_indexes() once at app startup in app.py.
"""
from db import db


def ensure_indexes():
    try:
        db.users.create_index("email", unique=True)
    except Exception as e:
        # Fails if duplicate emails already exist — clean those up, then re-run.
        print("Could not create unique email index:", e)

    db.lessons.create_index("order")
    db.quiz_questions.create_index("lesson_id")
    db.progress.create_index([("user_id", 1), ("lesson_id", 1)], unique=True)
    db.quiz_attempts.create_index([("user_id", 1), ("created_at", -1)])


if __name__ == "__main__":
    ensure_indexes()
    print("Indexes ensured.")