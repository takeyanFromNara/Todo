// UIレンダリングとDOM操作モジュール

/**
 * TODOリスト全体を描画
 * @param {Array} todos - TODOアイテムの配列
 * @param {String} filter - 現在のフィルタ ('all' | 'active' | 'completed')
 */
function renderTodos(todos, filter) {
    const todoList = document.getElementById('todo-list');

    // フィルタリング
    const filteredTodos = getFilteredTodos(todos, filter);

    // リストをクリア
    todoList.innerHTML = '';

    // 空の状態を表示
    if (filteredTodos.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'empty-message';
        emptyMessage.textContent = filter === 'completed'
            ? 'No completed tasks yet'
            : filter === 'active'
            ? 'No active tasks'
            : 'No tasks yet. Add one above!';
        todoList.appendChild(emptyMessage);
        return;
    }

    // 各TODOアイテムを描画
    filteredTodos.forEach(todo => {
        const todoElement = createTodoElement(todo);
        todoList.appendChild(todoElement);
    });
}

/**
 * フィルタに基づいてTODOをフィルタリング
 * @param {Array} todos - TODOアイテムの配列
 * @param {String} filter - フィルタタイプ
 * @returns {Array} フィルタリングされたTODO配列
 */
function getFilteredTodos(todos, filter) {
    switch (filter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        case 'all':
        default:
            return todos;
    }
}

/**
 * 個別のTODOアイテムHTML要素を作成
 * @param {Object} todo - TODOアイテム
 * @returns {HTMLElement} TODOアイテムの要素
 */
function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.id = todo.id;

    if (todo.completed) {
        li.classList.add('completed');
    }

    const todoContent = document.createElement('div');
    todoContent.className = 'todo-content';

    // チェックボックス
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;

    // ラベル（テキスト）
    const label = document.createElement('label');
    label.className = 'todo-text';
    label.textContent = todo.text;

    // アクションボタン
    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    // 編集ボタン
    const editBtn = document.createElement('button');
    editBtn.className = 'btn-icon edit-btn';
    editBtn.innerHTML = '<span>✏️</span>';
    editBtn.title = 'Edit';

    // 削除ボタン
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-icon delete-btn';
    deleteBtn.innerHTML = '<span>🗑️</span>';
    deleteBtn.title = 'Delete';

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    todoContent.appendChild(checkbox);
    todoContent.appendChild(label);
    todoContent.appendChild(actions);

    li.appendChild(todoContent);

    return li;
}

/**
 * タスクカウントの表示を更新
 * @param {Number} activeCount - アクティブなタスク数
 * @param {Number} totalCount - 総タスク数
 */
function updateTodoCount(activeCount, totalCount) {
    const activeCountEl = document.getElementById('active-count');
    const countLabel = document.getElementById('count-label');

    activeCountEl.textContent = activeCount;
    countLabel.textContent = activeCount === 1 ? 'item' : 'items';

    // クリアボタンの表示/非表示
    const clearBtn = document.getElementById('clear-completed');
    const completedCount = totalCount - activeCount;
    clearBtn.style.display = completedCount > 0 ? 'block' : 'none';
}

/**
 * フィルタボタンのアクティブ状態を更新
 * @param {String} filter - 現在のフィルタ
 */
function setActiveFilter(filter) {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

/**
 * 編集モードに入る
 * @param {HTMLElement} todoItem - TODOアイテム要素
 */
function enterEditMode(todoItem) {
    const label = todoItem.querySelector('.todo-text');
    const currentText = label.textContent;

    // 編集用のinput要素を作成
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = currentText;
    input.maxLength = 200;

    // ラベルを入力フィールドに置き換え
    label.replaceWith(input);
    input.focus();
    input.select();

    // 編集中のマーク
    todoItem.classList.add('editing');
}

/**
 * 編集モードを終了
 * @param {HTMLElement} todoItem - TODOアイテム要素
 * @param {String} originalText - 元のテキスト
 */
function exitEditMode(todoItem, originalText) {
    const input = todoItem.querySelector('.edit-input');
    if (!input) return;

    const label = document.createElement('label');
    label.className = 'todo-text';
    label.textContent = originalText;

    input.replaceWith(label);
    todoItem.classList.remove('editing');
}

/**
 * 通知メッセージを表示（オプション機能）
 * @param {String} message - 表示するメッセージ
 * @param {String} type - メッセージタイプ ('success' | 'error' | 'info')
 */
function showNotification(message, type = 'info') {
    // 簡易的な通知（コンソールログ）
    // 必要に応じてトーストUIなどを実装可能
    console.log(`[${type.toUpperCase()}] ${message}`);
}
