from flask import Flask, jsonify, request

app = Flask(__name__)

expenses = []  # kept in memory, so it empties when the app restarts
next_id = 1


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.get("/expenses")
def list_expenses():
    return jsonify(expenses)


@app.post("/expenses")
def add_expense():
    global next_id
    data = request.get_json()
    name = data.get("name", "").strip()
    amount = float(data.get("amount") or 0)

    if not name or amount <= 0:
        return jsonify(error="Enter a name and an amount above 0"), 400

    expense = {"id": next_id, "name": name, "amount": amount}
    expenses.append(expense)
    next_id += 1
    return jsonify(expense), 201

@app.delete("/expenses/<int:expense_id>")
def delete_expense(expense_id):
    expenses[:] = [e for e in expenses if e["id"] != expense_id]
    return "", 204


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
