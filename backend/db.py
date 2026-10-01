from pymongo import MongoClient
from gridfs import GridFS

# Replace with your actual connection string (Atlas or local)
MONGO_URI = "mongodb://localhost:27017"

client = MongoClient(MONGO_URI)
db = client["signvoice"]
fs = GridFS(db)