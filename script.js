
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const category = document.getElementById("category");
const deadline = document.getElementById("deadline");
const taskList = document.getElementById("taskList");
const filter = document.getElementById("filter");

const priority = document.getElementById("priority");
const searchInput = document.getElementById("searchInput");

let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];
let currentFilter = "all";
let editId = null;

document.getElementById("today").textContent =
    new Date().toDateString();

function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

taskForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = taskInput.value.trim();
    const date = deadline.value;

    if (name === "" || date === "") {
        alert("Please enter task name and deadline!");
        return;
    }

    if (editId !== null) {
    const task = tasks.find(t => t.id === editId);

    task.name = name;
    task.category = category.value;
    task.deadline = date;
    task.priority = priority.value;

    editId = null;
    document.getElementById("addBtn").textContent = "+ Add Task";

} else {
    tasks.push({
        id: Date.now(),
        name: name,
        category: category.value,
        deadline: date,
        priority: priority.value,
        completed: false
    });
}

    saveTasks();
    taskForm.reset();
    renderTasks();
});

function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

if (currentFilter === "pending") {
    filteredTasks = filteredTasks.filter(t => !t.completed);
} else if (currentFilter === "completed") {
    filteredTasks = filteredTasks.filter(t => t.completed);
}

const search = searchInput.value.toLowerCase();

filteredTasks = filteredTasks.filter(t =>
    t.name.toLowerCase().includes(search)
);

    filteredTasks.forEach(task => {
        const div = document.createElement("div");
        div.className = "task" + (task.completed ? " done" : "");

        const info = document.createElement("div");
        info.className = "task-info";

        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = task.completed;

        check.addEventListener("change", function() {
    task.completed = check.checked;

    if (task.completed) {
        task.completedAt = new Date().toISOString();
    } else {
        task.completedAt = null;
    }

    saveTasks();
    renderTasks();
});

        const details = document.createElement("div");

        const name = document.createElement("div");
        name.className = "task-name";
        name.textContent = task.name;

        const meta = document.createElement("div");
        meta.className = "task-meta";
        let today = new Date();
today.setHours(0, 0, 0, 0);

let dueDate = new Date(task.deadline);
dueDate.setHours(0, 0, 0, 0);

let status = "";

if (dueDate < today && !task.completed) {
    status = " • OVERDUE";
}
else if (dueDate.getTime() === today.getTime() && !task.completed) {
    status = " • DUE TODAY";
}
else if (!task.completed) {
    status = " • UPCOMING";
}

meta.textContent = task.category + " • " +
    (task.priority || "Medium") + " Priority • Due: " +
    task.deadline + status;

        details.append(name, meta);
        info.append(check, details);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const edit = document.createElement("button");
        edit.className = "edit-btn";
        edit.textContent = "Edit";

        edit.addEventListener("click", function() {
            taskInput.value = task.name;
            category.value = task.category;
            deadline.value = task.deadline;
            priority.value = task.priority || "Medium";
            editId = task.id;
            document.getElementById("addBtn").textContent = "Update Task";
            taskInput.focus();
        });

        const del = document.createElement("button");
        del.className = "delete-btn";
        del.textContent = "Delete";

        del.addEventListener("click", function() {
            if (editId === task.id) {
                editId = null;
                taskForm.reset();
                document.getElementById("addBtn").textContent = "+ Add Task";
            }

            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        actions.append(edit, del);
        div.append(info, actions);
        taskList.appendChild(div);
    });

    updateStats();
    renderWeeklyAnalytics();
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalCount").textContent = total;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("completedCount").textContent = completed;
    document.getElementById("progressCount").textContent = progress + "%";
    document.getElementById("circlePercent").textContent = progress + "%";

    document.getElementById("progressCircle").style.background =
        `conic-gradient(#536bd0 ${progress}%, #edf0f7 ${progress}%)`;

    let message = "Start with your first task!";

    if (total > 0 && progress === 100) {
        message = "Amazing! All tasks completed!";
    } else if (progress >= 50) {
        message = "Great work! Keep going!";
    } else if (completed > 0) {
        message = "Good start! Keep it up!";
    }

    document.getElementById("motivation").textContent = message;
}

filter.addEventListener("change", function() {
    currentFilter = filter.value;
    renderTasks();
});


function changeView(view) {

    currentFilter = view;
    filter.value = view;

    document.querySelectorAll(".nav").forEach(btn => {
        btn.classList.remove("active");
    });

    let title = "";
    let subtitle = "";

    if (view === "all") {
        document.getElementById("allNav").classList.add("active");
        title = "Dashboard";
        subtitle = "Organize your day. Achieve your goals.";
    }
    else if (view === "pending") {
        document.getElementById("pendingNav").classList.add("active");
        title = "Pending Tasks";
        subtitle = "Focus on what needs to be done.";
    }
    else {
        document.getElementById("completedNav").classList.add("active");
        title = "Completed Tasks";
        subtitle = "Look at everything you have achieved.";
    }

    document.getElementById("pageTitle").textContent = title;
    document.getElementById("pageSubtitle").textContent = subtitle;

    const content = document.querySelector(".content");

    content.classList.remove("page-animation");

    void content.offsetWidth;

    content.classList.add("page-animation");

    renderTasks();
}


document.getElementById("allNav").addEventListener("click", () => {
    changeView("all");
});

document.getElementById("pendingNav").addEventListener("click", () => {
    changeView("pending");
});

document.getElementById("completedNav").addEventListener("click", () => {
    changeView("completed");
});
searchInput.addEventListener("input", renderTasks);
renderTasks();
function renderWeeklyAnalytics() {
    const today = new Date();
    const startOfWeek = new Date(today);

    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const counts = [0, 0, 0, 0, 0, 0, 0];

    tasks.forEach(task => {
        if (task.completed && task.completedAt) {
            const completedDate = new Date(task.completedAt);

            if (completedDate >= startOfWeek) {
                counts[completedDate.getDay()]++;
            }
        }
    });

    const total = counts.reduce((sum, count) => sum + count, 0);

    document.getElementById("weeklyTotal").textContent = total;

    const chart = document.getElementById("weeklyChart");
    chart.innerHTML = "";

    const max = Math.max(...counts, 1);

    for (let i = 0; i < 7; i++) {
        const height = (counts[i] / max) * 100;

        chart.innerHTML += `
            <div class="chart-column">
                <div class="bar-area">
                    <div class="bar" style="height: ${height}%">
                        ${counts[i] > 0 ? counts[i] : ""}
                    </div>
                </div>
                <span>${days[i]}</span>
            </div>
        `;
    }
}