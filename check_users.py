"""
Check what users exist
"""
from models.database import db

users = list(db.users.find().limit(5))

print("\n" + "="*80)
print("AVAILABLE USERS")
print("="*80 + "\n")

for user in users:
    print(f"Email: {user.get('email')}")
    print(f"Role: {user.get('role')}")
    print(f"Name: {user.get('name')}")
    print("-" * 40)
