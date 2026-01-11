// アプリケーションのメインロジック

// グローバル状態管理
let state = {
    todos: [],
    filter: 'all'
};

/**
 * アプリケーションの初期化
 */
function init() {
    // localStorageからデータを読み込み
    const savedData = loadTodos();
    state.todos = savedData.todos;
    state.filter = savedData.filter;

    // UIを初期化
    renderUI();

    // イベントリスナーを設定
    setupEventListeners();

    console.log('TODO App initialized');
}

/**
 * UIを描画
 */
function renderUI() {
    renderTodos(state.todos, state.filter);
    updateCounts();
    setActiveFilter(state.filter);
}

/**
 * カウント表示を更新
 */
function updateCounts() {
    const activeCount = state.todos.filter(todo => !todo.completed).length;
    const totalCount = state.todos.length;
    updateTodoCount(activeCount, totalCount);
}

/**
 * 状態を保存
 */
function saveState() {
    saveTodos({
        todos: state.todos,
        filter: state.filter
    });
}

/**
 * イベントリスナーの設定
 */
function setupEventListeners() {
    // フォーム送信（タスク追加）
    const form = document.getElementById('todo-form');
    form.addEventListener('submit', handleAddTodo);

    // TODOリストへのイベント委譲
    const todoList = document.getElementById('todo-list');

    // チェックボックス（完了トグル）
    todoList.addEventListener('change', (e) => {
        if (e.target.classList.contains('todo-checkbox')) {
            const id = e.target.closest('.todo-item').dataset.id;
            toggleTodo(id);
        }
    });

    // 削除ボタン
    todoList.addEventListener('click', (e) => {
        if (e.target.closest('.delete-btn')) {
            const id = e.target.closest('.todo-item').dataset.id;
            deleteTodo(id);
        }
    });

    // 編集ボタン
    todoList.addEventListener('click', (e) => {
        if (e.target.closest('.edit-btn')) {
            const todoItem = e.target.closest('.todo-item');
            handleEditStart(todoItem);
        }
    });

    // 編集中のキー操作
    todoList.addEventListener('keydown', (e) => {
        if (e.target.classList.contains('edit-input')) {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleEditSave(e.target);
            } else if (e.key === 'Escape') {
                handleEditCancel(e.target);
            }
        }
    });

    // 編集中のフォーカスアウト
    todoList.addEventListener('blur', (e) => {
        if (e.target.classList.contains('edit-input')) {
            handleEditSave(e.target);
        }
    }, true);

    // フィルタボタン
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            setFilter(filter);
        });
    });

    // 完了済み一括削除
    const clearBtn = document.getElementById('clear-completed');
    clearBtn.addEventListener('click', clearCompleted);
}

/**
 * タスク追加ハンドラー
 * @param {Event} e - フォーム送信イベント
 */
function handleAddTodo(e) {
    e.preventDefault();

    const input = document.getElementById('todo-input');
    const text = input.value.trim();

    if (!text) {
        return;
    }

    if (text.length > 200) {
        showNotification('Task is too long (max 200 characters)', 'error');
        return;
    }

    addTodo(text);
    input.value = '';
    input.focus();
}

/**
 * タスクを追加
 * @param {String} text - タスクのテキスト
 */
function addTodo(text) {
    const now = Date.now();
    const newTodo = {
        id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
        text: text,
        completed: false,
        createdAt: now,
        updatedAt: now
    };

    // 新しいタスクを先頭に追加
    state.todos.unshift(newTodo);

    saveState();
    renderUI();

    showNotification('Task added', 'success');
}

/**
 * タスクを削除
 * @param {String} id - タスクのID
 */
function deleteTodo(id) {
    const todoIndex = state.todos.findIndex(todo => todo.id === id);
    if (todoIndex === -1) return;

    // 削除アニメーション用のクラスを追加
    const todoItem = document.querySelector(`[data-id="${id}"]`);
    if (todoItem) {
        todoItem.classList.add('removing');

        // アニメーション後に削除
        setTimeout(() => {
            state.todos.splice(todoIndex, 1);
            saveState();
            renderUI();
            showNotification('Task deleted', 'info');
        }, 300);
    } else {
        state.todos.splice(todoIndex, 1);
        saveState();
        renderUI();
    }
}

/**
 * タスクの完了状態をトグル
 * @param {String} id - タスクのID
 */
function toggleTodo(id) {
    const todo = state.todos.find(todo => todo.id === id);
    if (!todo) return;

    todo.completed = !todo.completed;
    todo.updatedAt = Date.now();

    saveState();
    renderUI();
}

/**
 * 編集開始ハンドラー
 * @param {HTMLElement} todoItem - TODOアイテム要素
 */
function handleEditStart(todoItem) {
    const label = todoItem.querySelector('.todo-text');
    const originalText = label.textContent;

    // 編集モードに入る
    enterEditMode(todoItem);

    // 元のテキストを保存
    todoItem.dataset.originalText = originalText;
}

/**
 * 編集保存ハンドラー
 * @param {HTMLElement} input - 編集用のinput要素
 */
function handleEditSave(input) {
    const todoItem = input.closest('.todo-item');
    if (!todoItem) return;

    const newText = input.value.trim();
    const id = todoItem.dataset.id;

    if (!newText) {
        // 空の場合はキャンセル
        handleEditCancel(input);
        return;
    }

    if (newText.length > 200) {
        showNotification('Task is too long (max 200 characters)', 'error');
        return;
    }

    // タスクを更新
    editTodo(id, newText);
}

/**
 * 編集キャンセルハンドラー
 * @param {HTMLElement} input - 編集用のinput要素
 */
function handleEditCancel(input) {
    const todoItem = input.closest('.todo-item');
    if (!todoItem) return;

    const originalText = todoItem.dataset.originalText || '';
    exitEditMode(todoItem, originalText);
}

/**
 * タスクを編集
 * @param {String} id - タスクのID
 * @param {String} newText - 新しいテキスト
 */
function editTodo(id, newText) {
    const todo = state.todos.find(todo => todo.id === id);
    if (!todo) return;

    todo.text = newText;
    todo.updatedAt = Date.now();

    saveState();
    renderUI();

    showNotification('Task updated', 'success');
}

/**
 * フィルタを設定
 * @param {String} filter - フィルタタイプ ('all' | 'active' | 'completed')
 */
function setFilter(filter) {
    state.filter = filter;
    saveState();
    renderUI();
}

/**
 * 完了済みタスクを一括削除
 */
function clearCompleted() {
    const completedCount = state.todos.filter(todo => todo.completed).length;

    if (completedCount === 0) {
        return;
    }

    if (confirm(`Delete ${completedCount} completed task(s)?`)) {
        state.todos = state.todos.filter(todo => !todo.completed);
        saveState();
        renderUI();

        showNotification(`${completedCount} completed task(s) deleted`, 'info');
    }
}

// ページ読み込み時にアプリケーションを初期化
document.addEventListener('DOMContentLoaded', init);
