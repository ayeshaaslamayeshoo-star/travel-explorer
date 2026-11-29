
from flask import Flask, jsonify, request, send_from_directory
import json
import os

app = Flask(__name__)

# Project Folder
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# JSON Files
CONTACTS_FILE = os.path.join(BASE_DIR, "contacts.json")
DESTINATIONS_FILE = os.path.join(BASE_DIR, "destinations.json")


# Home Page
@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


# CSS File
@app.route("/style.css")
def css():
    return send_from_directory(BASE_DIR, "style.css")


# JavaScript File
@app.route("/script.js")
def javascript():
    return send_from_directory(BASE_DIR, "script.js")


# Images Folder
@app.route("/images/<path:filename>")
def images(filename):
    return send_from_directory(os.path.join(BASE_DIR, "images"), filename)


# Destinations API
@app.route("/api/destinations")
def destinations():

    print("Destinations file:", DESTINATIONS_FILE)
    print("File exists:", os.path.exists(DESTINATIONS_FILE))

    try:
        with open(DESTINATIONS_FILE, "r", encoding="utf-8") as file:
            places = json.load(file)

        print("Destinations loaded:", places)

        return jsonify(places)

    except FileNotFoundError:
        print("ERROR: destinations.json file not found!")
        return jsonify({"error": "Destinations file not found"}), 404

    except json.JSONDecodeError as e:
        print("JSON ERROR:", e)
        return jsonify({"error": "Invalid JSON format"}), 500


# Contact Form API
@app.route("/api/contact", methods=["POST"])
def contact():

    data = request.get_json()

    if not data:
        return jsonify({"message": "No data received"}), 400

    try:
        if os.path.exists(CONTACTS_FILE):
            with open(CONTACTS_FILE, "r", encoding="utf-8") as file:
                contacts = json.load(file)
        else:
            contacts = []

        contacts.append(data)

        with open(CONTACTS_FILE, "w", encoding="utf-8") as file:
            json.dump(contacts, file, indent=4)

        print("Message saved successfully!")
        print("New Contact Message:", data)

        return jsonify({
            "message": "Message received and saved successfully!"
        }), 200

    except Exception as e:
        print("Saving error:", e)

        return jsonify({
            "message": "Error saving message"
        }), 500


# View Contact Messages API
@app.route("/api/contacts", methods=["GET"])
def view_contacts():

    if os.path.exists(CONTACTS_FILE):
        with open(CONTACTS_FILE, "r", encoding="utf-8") as file:
            contacts = json.load(file)

        return jsonify(contacts)

    return jsonify([])


# Contact Messages Dashboard
@app.route("/messages")
def messages_page():
    return send_from_directory(BASE_DIR, "messages.html")


# Admin Dashboard API
@app.route("/api/dashboard")
def dashboard_data():

    if os.path.exists(CONTACTS_FILE):
        with open(CONTACTS_FILE, "r", encoding="utf-8") as file:
            contacts = json.load(file)
    else:
        contacts = []

    if os.path.exists(DESTINATIONS_FILE):
        with open(DESTINATIONS_FILE, "r", encoding="utf-8") as file:
            destinations = json.load(file)
    else:
        destinations = []

    return jsonify({
        "total_messages": len(contacts),
        "total_destinations": len(destinations),
        "recent_messages": contacts[-5:][::-1]
    })


# Admin Dashboard Page
@app.route("/admin")
def admin_page():
    return send_from_directory(BASE_DIR, "admin.html")


# Run Server
if __name__ == "__main__":
    print("Project folder:", BASE_DIR)
    print("Destinations file:", DESTINATIONS_FILE)
    print("Destinations file exists:", os.path.exists(DESTINATIONS_FILE))

    app.run(debug=True)
