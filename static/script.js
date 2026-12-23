const form = document.getElementById("form");
const list = document.getElementById("list");

// get all expenses from Python and show them
async function load() {
  const response = await fetch("/expenses");
  const expenses = await response.json();

  list.innerHTML = "";
  let total = 0;

  for (const e of expenses) {
    const li = document.createElement("li");
    li.textContent = `${e.name} - ₹${e.amount.toFixed(2)} `;
        const button = document.createElement("button");
    button.textContent = "❌";
    button.onclick = async () => {
      await fetch(`/expenses/${e.id}`, { method: "DELETE" });
      load();
    };
    li.appendChild(button);
    list.appendChild(li);
    total += e.amount;
  }

  document.getElementById("total").textContent =
    `${total.toFixed(2)} (${expenses.length} items 🎁)`;
}

// send a new expense to Python
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await fetch("/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: document.getElementById("name").value,
      amount: document.getElementById("amount").value,
    }),
  });
  form.reset();
  load();
});

load();
