document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const dateTimeInput = document.getElementById('dateTimeInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');

    // Load tasks from localStorage
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // Initialize app
    renderTasks();

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    
    // Add task on Enter key in input field
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function formatDate(dateString) {
        if (!dateString) return '';
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    function addTask() {
        const text = taskInput.value.trim();
        const dateTime = dateTimeInput.value;

        if (text === '') {
            alert('Please enter a task!');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: text,
            dateTime: dateTime,
            completed: false
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks();

        // Clear inputs
        taskInput.value = '';
        dateTimeInput.value = '';
        taskInput.focus();
    }

    function deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
        }
    }

    function toggleComplete(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }

    function editTask(id) {
        const taskToEdit = tasks.find(task => task.id === id);
        if (!taskToEdit) return;

        const newText = prompt('Edit your task:', taskToEdit.text);
        if (newText !== null && newText.trim() !== '') {
            tasks = tasks.map(task => {
                if (task.id === id) {
                    return { ...task, text: newText.trim() };
                }
                return task;
            });
            saveTasks();
            renderTasks();
        }
    }

    function renderTasks() {
        taskList.innerHTML = '';

        // Sort tasks: Incomplete first, by date (if exists)
        // This is a simple sort, can be enhanced
        tasks.sort((a, b) => {
            if (a.completed === b.completed) {
                return b.id - a.id; // Newest first
            }
            return a.completed ? 1 : -1;
        });

        if (tasks.length === 0) {
            taskList.innerHTML = '<li style="text-align: center; color: #888; padding: 20px;">No tasks yet. Add one above!</li>';
            return;
        }

        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="task-content">
                    <span class="task-text">${escapeHtml(task.text)}</span>
                    ${task.dateTime ? `<span class="task-date"><i class="fa-regular fa-clock"></i> ${formatDate(task.dateTime)}</span>` : ''}
                </div>
                <div class="task-actions">
                    <button class="action-btn complete-btn" title="${task.completed ? 'Mark Incomplete' : 'Mark Complete'}" onclick="window.app.toggleComplete(${task.id})">
                        <i class="fa-solid ${task.completed ? 'fa-rotate-left' : 'fa-check'}"></i>
                    </button>
                    <button class="action-btn edit-btn" title="Edit" onclick="window.app.editTask(${task.id})">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Delete" onclick="window.app.deleteTask(${task.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
            taskList.appendChild(li);
        });
    }

    // Helper to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Expose functions globally for inline onclick handlers (cleaner than adding event listeners to every button dynamically each render)
    window.app = {
        deleteTask,
        toggleComplete,
        editTask
    };
});
