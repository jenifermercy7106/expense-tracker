import json
import os
from datetime import date

from flask import Flask, jsonify, request

app = Flask(__name__)

DATA_FILE = "data/expenses.json"  # saved here so history survives restarts


def read_expenses():
    if not os.path.exists(DATA_FILE):
        return []
    with open(DATA_FILE) as file:
        return json.load(file)


def save_expenses(expenses):
    os.makedirs("data", exist_ok=True)
    with open(DATA_FILE, "w") as file:
        json.dump(expenses, file)


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.get("/expenses")
def list_expenses():
    return jsonify(read_expenses())


@app.post("/expenses")
def add_expense():
    data = request.get_json()
    name = data.get("name", "").strip()
    amount = float(data.get("amount") or 0)
    day = data.get("date", "")

    if not name or amount <= 0 or not day:
        return jsonify(error="Enter a description, amount and date"), 400
    date.fromisoformat(day)  # stops invalid dates

    expenses = read_expenses()
    new_id = max((e["id"] for e in expenses), default=0) + 1
    expense = {"id": new_id, "name": name, "amount": amount, "date": day}
    expenses.append(expense)
    save_expenses(expenses)
    return jsonify(expense), 201


@app.delete("/expenses/<int:expense_id>")
def delete_expense(expense_id):
    save_expenses([e for e in read_expenses() if e["id"] != expense_id])
    return "", 204


@app.post("/reset")
def reset_total():
    expenses = read_expenses()
    for e in expenses:
        e["old"] = True  # still saved, but not counted on Home
    save_expenses(expenses)
    return "", 204


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)