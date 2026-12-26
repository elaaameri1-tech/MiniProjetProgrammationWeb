/* =========================================================
   To-Do List — Interactions
   ---------------------------------------------------------
   - Ajout de tâche (Entrée ou bouton), refus des tâches vides
   - Marquer terminée / supprimer
   - Compteur des tâches restantes
   - Filtres : toutes / actives / terminées
   - Modification inline d'une tâche (bonus)
   - Persistance dans localStorage
   ========================================================= */

'use strict';

/* ---------- Références DOM ---------- */
const form       = document.getElementById('taskForm');
const input      = document.getElementById('taskInput');
const errorMsg   = document.getElementById('formError');
const list       = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const remaining  = document.getElementById('remainingCount');
const clearDone  = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');

/* ---------- État ---------- */
const STORAGE_KEY = 'todo-tasks-v1';
let tasks = loadTasks();
let currentFilter = 'all';

/* ---------- Persistance ---------- */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('localStorage illisible, réinitialisation.');
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/* ---------- Rendu ---------- */
function getVisibleTasks() {
  if (currentFilter === 'active')    return tasks.filter(t => !t.completed);
  if (currentFilter === 'completed') return tasks.filter(t => t.completed);
  return tasks;
}

function render() {
  const visible = getVisibleTasks();
  list.innerHTML = '';

  visible.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    /* Case à cocher */
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label',
      task.completed ? 'Marquer comme non terminée' : 'Marquer comme terminée');
    checkbox.addEventListener('change', () => toggleTask(task.id));

    /* Texte */
    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.text;

    /* Actions */
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn edit';
    editBtn.setAttribute('aria-label', 'Modifier la tâche');
    editBtn.textContent = '✏️';
    editBtn.addEventListener('click', () => startEdit(li, task));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn delete';
    delBtn.setAttribute('aria-label', 'Supprimer la tâche');
    delBtn.textContent = '🗑️';
    delBtn.addEventListener('click', () => deleteTask(task.id));

    actions.append(editBtn, delBtn);
    li.append(checkbox, span, actions);
    list.appendChild(li);
  });

  /* État vide */
  emptyState.hidden = visible.length > 0;

  /* Compteur */
  const activeCount = tasks.filter(t => !t.completed).length;
  remaining.textContent =
    activeCount === 0 ? 'Aucune tâche restante'
    : activeCount === 1 ? '1 tâche restante'
    : `${activeCount} tâches restantes`;

  /* Bouton "supprimer les terminées" */
  const hasCompleted = tasks.some(t => t.completed);
  clearDone.disabled = !hasCompleted;
  clearDone.style.opacity = hasCompleted ? '1' : '0.4';
  clearDone.style.cursor  = hasCompleted ? 'pointer' : 'not-allowed';
}

/* ---------- Actions ---------- */
function addTask(text) {
  const clean = text.trim();
  if (!clean) {
    errorMsg.textContent = '⚠️ La tâche ne peut pas être vide.';
    form.classList.remove('shake');
    void form.offsetWidth; // force reflow pour relancer l'animation
    form.classList.add('shake');
    input.focus();
    return;
  }

  tasks.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text: clean,
    completed: false,
    createdAt: Date.now()
  });
  saveTasks();
  render();
  errorMsg.textContent = '';
  input.value = '';
  input.focus();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function startEdit(li, task) {
  const span = li.querySelector('.task-text');
  if (!span) return;

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'task-edit';
  editInput.value = task.text;
  editInput.maxLength = 120;

  span.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  function commit() {
    const newText = editInput.value.trim();
    if (newText && newText !== task.text) {
      task.text = newText;
      saveTasks();
    }
    render();
  }

  editInput.addEventListener('blur', commit);
  editInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); editInput.blur(); }
    if (e.key === 'Escape') { editInput.value = task.text; editInput.blur(); }
  });
}

/* ---------- Événements ---------- */
form.addEventListener('submit', e => {
  e.preventDefault();
  addTask(input.value);
});

input.addEventListener('input', () => {
  if (errorMsg.textContent) errorMsg.textContent = '';
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearDone.addEventListener('click', () => {
  if (!tasks.some(t => t.completed)) return;
  if (!confirm('Supprimer toutes les tâches terminées ?')) return;
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  render();
});

/* ---------- Initialisation ---------- */
render();
input.focus();