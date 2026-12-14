
// STUDYSPACE - COMPLETE APPLICATION

// GET HTML ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const taskSubject = document.getElementById("taskSubject");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const totalSessions = document.getElementById("totalSessions");

const searchTask = document.getElementById("searchTask");
const filterSubject = document.getElementById("filterSubject");
const filterPriority = document.getElementById("filterPriority");
const filterStatus = document.getElementById("filterStatus");

const submitTaskButton = document.getElementById("submitTaskButton");
const cancelEditButton = document.getElementById("cancelEditButton");

const scheduleForm = document.getElementById("scheduleForm");
const sessionTitle = document.getElementById("sessionTitle");
const sessionSubject = document.getElementById("sessionSubject");
const sessionDate = document.getElementById("sessionDate");
const startTime = document.getElementById("startTime");
const endTime = document.getElementById("endTime");

const scheduleList = document.getElementById("scheduleList");
const scheduleDateFilter = document.getElementById("scheduleDateFilter");


// LOAD SAVED DATA

function loadData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

let tasks = loadData("studyspaceTasks");
let sessions = loadData("studyspaceSessions");

let editingTaskId = null;


// SAVE DATA

function saveTasks() {
    localStorage.setItem("studyspaceTasks", JSON.stringify(tasks));
}

function saveSessions() {
    localStorage.setItem("studyspaceSessions", JSON.stringify(sessions));
}


// CREATE TEXT ELEMENT SAFELY

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


// DISPLAY TASKS

function displayTasks() {

    taskList.replaceChildren();

    const searchValue = searchTask.value.toLowerCase().trim();

    const filteredTasks = tasks.filter(function(task) {

        const matchesSearch =
            task.name.toLowerCase().includes(searchValue);

        const matchesSubject =
            filterSubject.value === "All" ||
            task.subject === filterSubject.value;

        const matchesPriority =
            filterPriority.value === "All" ||
            task.priority === filterPriority.value;

        const matchesStatus =
            filterStatus.value === "All" ||
            (filterStatus.value === "Completed" && task.completed) ||
            (filterStatus.value === "Pending" && !task.completed);

        return matchesSearch &&
            matchesSubject &&
            matchesPriority &&
            matchesStatus;
    });

    if (filteredTasks.length === 0) {

        const message = createElement(
            "p",
            "",
            tasks.length === 0
                ? "No tasks yet. Add your first task!"
                : "No matching tasks found."
        );

        taskList.appendChild(message);
    }

    filteredTasks.forEach(function(task) {

        const card = createElement(
            "div",
            task.completed ? "task completed" : "task"
        );

        const title = createElement("h3", "", task.name);

        const details = createElement(
            "p",
            "",
            "Subject: " + task.subject +
            " | Deadline: " + (task.date || "Not set")
        );

        const priority = createElement(
            "span",
            "",
            "Priority: " + task.priority
        );

        const actions = createElement("div", "task-actions");


        // COMPLETE BUTTON

        const completeButton = createElement(
            "button",
            "complete-btn",
            task.completed ? "Undo" : "Complete"
        );

        completeButton.addEventListener("click", function() {

            task.completed = !task.completed;

            saveTasks();
            displayTasks();
        });


        // EDIT BUTTON

        const editButton = createElement(
            "button",
            "edit-btn",
            "Edit"
        );

        editButton.addEventListener("click", function() {

            taskName.value = task.name;
            taskSubject.value = task.subject;
            taskPriority.value = task.priority;
            taskDate.value = task.date || "";

            editingTaskId = task.id;

            submitTaskButton.textContent = "Update Task";
            cancelEditButton.classList.remove("hidden");

            document.getElementById("taskFormTitle").textContent =
                "Edit Your Task";

            taskForm.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        });


        // DELETE BUTTON

        const deleteButton = createElement(
            "button",
            "delete-btn",
            "Delete"
        );

        deleteButton.addEventListener("click", function() {

            tasks = tasks.filter(function(item) {
                return item.id !== task.id;
            });

            if (editingTaskId === task.id) {
                resetTaskForm();
            }

            saveTasks();
            displayTasks();
        });


        actions.append(
            completeButton,
            editButton,
            deleteButton
        );

        card.append(
            title,
            details,
            priority,
            actions
        );

        taskList.appendChild(card);

    });

    updateDashboard();
}


// UPDATE DASHBOARD

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
    totalSessions.textContent = sessions.length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.querySelector(".progress-fill").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% of your tasks completed.";
}


// RESET TASK FORM

function resetTaskForm() {

    taskForm.reset();

    editingTaskId = null;

    submitTaskButton.textContent = "+ Add Task";

    cancelEditButton.classList.add("hidden");

    document.getElementById("taskFormTitle").textContent =
        "Add a New Task";
}

cancelEditButton.addEventListener("click", resetTaskForm);


// ADD OR UPDATE TASK

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = taskName.value.trim();

    if (!name) {
        alert("Please enter a task name!");
        return;
    }

    if (editingTaskId !== null) {

        const task = tasks.find(function(item) {
            return item.id === editingTaskId;
        });

        if (task) {
            task.name = name;
            task.subject = taskSubject.value;
            task.priority = taskPriority.value;
            task.date = taskDate.value;
        }

    } else {

        tasks.push({
            id: Date.now(),
            name: name,
            subject: taskSubject.value,
            priority: taskPriority.value,
            date: taskDate.value,
            completed: false
        });
    }

    saveTasks();
    resetTaskForm();
    displayTasks();

});


// SEARCH AND FILTER

searchTask.addEventListener("input", displayTasks);

filterSubject.addEventListener("change", displayTasks);

filterPriority.addEventListener("change", displayTasks);

filterStatus.addEventListener("change", displayTasks);


// FORMAT TIME

function formatTime(time) {

    const parts = time.split(":");

    let hour = Number(parts[0]);
    const minute = parts[1];

    const period = hour >= 12 ? "PM" : "AM";

    hour = hour % 12 || 12;

    return hour + ":" + minute + " " + period;
}


// DISPLAY TIMETABLE

function displaySessions() {

    scheduleList.replaceChildren();

    const selectedDate = scheduleDateFilter.value;

    const filteredSessions = sessions
        .filter(function(session) {
            return !selectedDate || session.date === selectedDate;
        })
        .sort(function(a, b) {
            return (a.date + a.start).localeCompare(
                b.date + b.start
            );
        });

    if (filteredSessions.length === 0) {

        const message = createElement(
            "p",
            "",
            "No study sessions found. Add your first session!"
        );

        scheduleList.appendChild(message);
    }

    filteredSessions.forEach(function(session) {

        const card = createElement("div", "schedule-item");

        const time = createElement(
            "div",
            "schedule-time",
            formatTime(session.start) + " - " +
            formatTime(session.end)
        );

        const title = createElement(
            "h3",
            "",
            session.title
        );

        const subject = createElement(
            "p",
            "",
            "Subject: " + session.subject
        );

        const date = createElement(
            "p",
            "",
            "Date: " + session.date
        );

        const deleteButton = createElement(
            "button",
            "delete-btn",
            "Delete Session"
        );

        deleteButton.addEventListener("click", function() {

            sessions = sessions.filter(function(item) {
                return item.id !== session.id;
            });

            saveSessions();
            displaySessions();
            updateDashboard();
        });

        card.append(
            time,
            title,
            subject,
            date,
            deleteButton
        );

        scheduleList.appendChild(card);

    });

}


// ADD STUDY SESSION

scheduleForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (endTime.value <= startTime.value) {
        alert("End time must be later than start time!");
        return;
    }

    const newSession = {
        id: Date.now(),
        title: sessionTitle.value.trim(),
        subject: sessionSubject.value,
        date: sessionDate.value,
        start: startTime.value,
        end: endTime.value
    };

    if (!newSession.title) {
        alert("Please enter a session title!");
        return;
    }

    sessions.push(newSession);

    saveSessions();

    scheduleForm.reset();

    displaySessions();
    updateDashboard();

});


// FILTER TIMETABLE BY DATE

scheduleDateFilter.addEventListener(
    "change",
    displaySessions
);


// SET DEFAULT DATE TO TODAY

const today = new Date();
const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

sessionDate.value = localDate;
scheduleDateFilter.value = localDate;


// LOAD EVERYTHING

displayTasks();
displaySessions();
updateDashboard();

console.log("StudySpace is ready!");
console.log("Your productivity journey starts here!");
