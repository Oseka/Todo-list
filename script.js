let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const itemsLeft = document.getElementById('items-left');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');

document.addEventListener('DOMContentLoaded', () => {
    renderTodos();
    setupDragAndDrop();
});
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && todoInput.value.trim() !== '') {
        const newTodo = {
            id: Date.now(),
            text: todoInput.value,
            completed: false
        };
        todos.push(newTodo);
        saveAndRender();
        todoInput.value = '';
    }
});

todoList.addEventListener('click', (e) => {
    const target = e.target;
    const li = target.closest('.todo-item');
    if (!li) return;
    const id = Number(li.dataset.id);

    if (target.classList.contains('checkbox-circle') || target.tagName === 'INPUT') {
        const todo = todos.find(t => t.id === id);
        todo.completed = !todo.completed;
    } else if (target.closest('.delete-btn')) {
        todos = todos.filter(t => t.id !== id);
    }
    saveAndRender();
});


clearCompletedBtn.addEventListener('click', () => {
    todos = todos.filter(todo => !todo.completed);
    saveAndRender();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

themeToggle.addEventListener('click', () => {
    const body = document.body;
    const isDark = body.getAttribute('data-theme') === 'dark';
    body.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeIcon.src = isDark ? './images/icon-moon.svg' : './images/icon-sun.svg';
});

function saveAndRender() {
    localStorage.setItem('todos', JSON.stringify(todos));
    renderTodos();
}

function renderTodos() {
    let filtered = todos;
    if (currentFilter === 'active') filtered = todos.filter(t => !t.completed);
    if (currentFilter === 'completed') filtered = todos.filter(t => t.completed);

    todoList.innerHTML = filtered.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}" draggable="true">
            <div class="checkbox-circle">
                ${todo.completed ? '<img src="./images/icon-check.svg" alt="">' : ''}
            </div>
            <p class="todo-text">${todo.text}</p>
            <button class="delete-btn"><img src="./images/icon-cross.svg" alt="Delete"></button>
        </li>
    `).join('');

    const activeCount = todos.filter(t => !t.completed).length;
    itemsLeft.innerText = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
}

function setupDragAndDrop() {
    let draggedItem = null;

    todoList.addEventListener('dragstart', (e) => {
        draggedItem = e.target;
        e.target.style.opacity = '0.5';
    });

    todoList.addEventListener('dragend', (e) => {
        e.target.style.opacity = '1';
    });

    todoList.addEventListener('dragover', (e) => {
        e.preventDefault();
        const afterElement = getDragAfterElement(todoList, e.clientY);
        if (afterElement == null) {
            todoList.appendChild(draggedItem);
        } else {
            todoList.insertBefore(draggedItem, afterElement);
        }
    });


    todoList.addEventListener('drop', () => {
        const newOrderIds = Array.from(todoList.querySelectorAll('.todo-item'))
                                .map(li => Number(li.dataset.id));
        const reorderedTodos = newOrderIds.map(id => todos.find(t => t.id === id));
        todos = reorderedTodos;
        localStorage.setItem('todos', JSON.stringify(todos));
    });
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.todo-item:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}