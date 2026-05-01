const API_URL = 'http://localhost:3000/api/todos'; 

let todos = [];
let currentFilter = 'all';

// DOM Elements
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
//const clearBtn = document.getElementById('clearBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalTodos = document.getElementById('totalTodos');
const completedTodos = document.getElementById('completedTodos');
const remainingTodos = document.getElementById('remainingTodos');

// Event Listeners
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
});
//clearBtn.addEventListener('click', clearAllTodos); --> clear all
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderTodos();
    });
});

document.addEventListener('DOMContentLoaded', loadTodos);

// Load todos from server
async function loadTodos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to load todos');
        todos = await response.json();
        renderTodos();
    } catch (error) {
        console.error('Error loading todos:', error);
        showErrorMessage('Failed to load todos');
    }
}

// Add new todo
async function addTodo() {
    const title = todoInput.value.trim();
    
    if (title === '') {
        todoInput.focus();
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title })
        });

        if (!response.ok) throw new Error('Failed to add todo');
        
        const newTodo = await response.json();
        todos.push(newTodo);
        todoInput.value = '';
        todoInput.focus();
        renderTodos();
    } catch (error) {
        console.error('Error adding todo:', error);
        showErrorMessage('Failed to add todo');
    }
}

// Toggle todo completion

async function toggleTodo(id) {
    const todo = todos.find(t => t._id === id);
    if (!todo) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ isCompleted: !todo.isCompleted })
        });

        if (!response.ok) throw new Error('Failed to update todo');
        
        todo.isCompleted = !todo.isCompleted;
        renderTodos();
    } catch (error) {
        console.error('Error updating todo:', error);
        showErrorMessage('Failed to update todo');
    }
}

// Delete todo

async function deleteTodo(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete todo');
        
        todos = todos.filter(t => t._id !== id);
        renderTodos();
    } catch (error) {
        console.error('Error deleting todo:', error);
        showErrorMessage('Failed to delete todo');
    }
}

// Clear all todos --> optipnal 
// async function clearAllTodos() {
//     if (todos.length === 0) return;
    
//     if (!confirm('Are you sure you want to delete all todos?')) return;

//     try {
//         const response = await fetch(API_URL, {
//             method: 'DELETE'
//         });

//         if (!response.ok) throw new Error('Failed to clear todos');
        
//         todos = [];
//         renderTodos();
//     } catch (error) {
//         console.error('Error clearing todos:', error);
//         showErrorMessage('Failed to clear todos');
//     }
// }

// Render todos based on filter
function renderTodos() {
    todoList.innerHTML = '';
    
    let filteredTodos = todos;
    
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(t => !t.isCompleted);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.isCompleted);
    }

    if (filteredTodos.length === 0) {
        emptyState.classList.add('show');
        //clearBtn.disabled = todos.length === 0; --> cleat btn 
        updateStats();
        return;
    }

    emptyState.classList.remove('show');
    //clearBtn.disabled = false; --> cleat btn

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.isCompleted ? 'completed' : ''}`;
        
        li.innerHTML = `
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.isCompleted ? 'checked' : ''}
                onchange="toggleTodo('${todo._id}')"
            >
            <span class="todo-text">${escapeHtml(todo.title)}</span>
            <button class="delete-btn" onclick="deleteTodo('${todo._id}')">Delete</button>
        `;
        
        todoList.appendChild(li);
    });

    updateStats();
}

// Update statistics
function updateStats() {
    const completed = todos.filter(t => t.isCompleted).length;
    const remaining = todos.length - completed;

    totalTodos.textContent = todos.length;
    completedTodos.textContent = completed;
    remainingTodos.textContent = remaining;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show error message
function showErrorMessage(message) {
    alert(message);
}
