const $ = (id) => document.getElementById(id);
const money = (value) => `₹${value.toFixed(2)}`;
const today = () => new Date().toLocaleDateString("en-CA"); // like 2026-12-23
const nice = (day) => new Date(`${day}T00:00`).toLocaleDateString("en-IN", { dateStyle: "medium" });

let view = "home"; // home or history

// make a piece of HTML with some text in it
function make(tag, text, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

async function load() {
  const response = await fetch("/expenses");
  const expenses = await response.json();
  expenses.sort((a, b) => b.date.localeCompare(a.date)); // newest first

  // choose which expenses to show
  let shown = expenses.filter((e) => !e.old); // Home skips reset ones
  let label = "Total spent";
  if (view === "history") {
    const day = $("pick").value;
    shown = expenses.filter((e) => e.date === day);
    label = `Spent on ${nice(day)}`;
  }

  // one small button for each date that has expenses
  $("dates").innerHTML = "";
  for (const day of new Set(expenses.map((e) => e.date))) {
    const button = make("button", nice(day), day === $("pick").value ? "active" : "");
    button.onclick = () => {
      $("pick").value = day;
      load();
    };
    $("dates").appendChild(button);
  }

  $("list").innerHTML = shown.length ? "" : "<p>No expenses to show.</p>";
  for (const e of shown) {
    const button = make("button", "Delete");
    button.onclick = async () => {
      await fetch(`/expenses/${e.id}`, { method: "DELETE" });
      load();
    };
    const row = make("div", "", "row");
    row.append(make("span", e.name), make("span", nice(e.date)), make("span", money(e.amount)), button);
    $("list").appendChild(row);
  }

  $("label").textContent = label;
  $("total").textContent = money(shown.reduce((sum, e) => sum + e.amount, 0));
  $("count").textContent = `${shown.length} ${shown.length === 1 ? "item" : "items"}`;
}

// Home, History and This month buttons
for (const tab of document.querySelectorAll("nav button")) {
  tab.onclick = () => {
    view = tab.dataset.view;
    document.querySelector("nav .active").classList.remove("active");
    tab.classList.add("active");
    $("form").hidden = view !== "home";
    $("history").hidden = view !== "history";
    load();
  };
}

$("pick").onchange = load;

$("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  await fetch("/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: $("name").value, amount: $("amount").value, date: $("date").value }),
  });
  $("form").reset();
  $("date").value = today();
  load();
});

$("restart").onclick = async () => {
  if (!confirm("Start the total from zero? History will be kept.")) return;
  await fetch("/reset", { method: "POST" });
  load();
};

$("today").textContent = nice(today());
$("date").value = today();
$("pick").value = today();
load();