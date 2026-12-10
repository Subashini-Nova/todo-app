var list = document.getElementById("list");
var form = document.getElementById("form");
var input = document.getElementById("text");
var count = document.getElementById("count");

var tasks = load();
var filter = "all";

function load() {
  try {
    var data = JSON.parse(localStorage.getItem("tasks"));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (e) {}
}

function render() {
  list.innerHTML = "";

  var shown = tasks.filter(function (t) {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  shown.forEach(function (t) {
    var li = document.createElement("li");
    li.dataset.id = t.id;
    if (t.done) li.classList.add("done");

    var box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    box.dataset.action = "toggle";
    box.setAttribute("aria-label", "Mark complete");

    var label = document.createElement("span");
    label.textContent = t.text; // safe: textContent, not innerHTML

    var del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "del";
    del.dataset.action = "delete";

    li.append(box, label, del);
    list.append(li);
  });

  var left = tasks.filter(function (t) { return !t.done; }).length;
  count.textContent = left + " left";
}

// Add a task (button click or Enter key)
form.addEventListener("submit", function (e) {
  e.preventDefault();
  var text = input.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  save();
  render();
});

// Event delegation: one listener for complete and delete
list.addEventListener("click", function (e) {
  var action = e.target.dataset.action;
  if (!action) return;
  var id = Number(e.target.closest("li").dataset.id);

  if (action === "delete") {
    tasks = tasks.filter(function (t) { return t.id !== id; });
  }
  if (action === "toggle") {
    tasks.forEach(function (t) { if (t.id === id) t.done = !t.done; });
  }
  save();
  render();
});

// Filters
document.querySelector(".filters").addEventListener("click", function (e) {
  if (!e.target.dataset.filter) return;
  filter = e.target.dataset.filter;
  document.querySelectorAll(".filters button").forEach(function (b) {
    b.classList.toggle("active", b === e.target);
  });
  render();
});

// Clear completed
document.getElementById("clear").addEventListener("click", function () {
  tasks = tasks.filter(function (t) { return !t.done; });
  save();
  render();
});

render();