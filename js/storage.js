// localStorage管理モジュール

const STORAGE_KEY = 'todo-app-data';

/**
 * localStorageからTODOデータを読み込む
 * @returns {Object} { todos: Array, filter: String }
 */
function loadTodos() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            const parsed = JSON.parse(data);

            // データ検証
            if (validateTodoData(parsed)) {
                return parsed;
            }
        }
    } catch (error) {
        console.error('Failed to load todos from localStorage:', error);
    }

    // デフォルト値を返す
    return {
        todos: [],
        filter: 'all'
    };
}

/**
 * TODOデータをlocalStorageに保存
 * @param {Object} data - { todos: Array, filter: String }
 * @returns {Boolean} 保存成功かどうか
 */
function saveTodos(data) {
    try {
        const jsonString = JSON.stringify(data);
        localStorage.setItem(STORAGE_KEY, jsonString);
        return true;
    } catch (error) {
        console.error('Failed to save todos to localStorage:', error);

        // ストレージが満杯の場合のエラーハンドリング
        if (error.name === 'QuotaExceededError') {
            console.error('localStorage quota exceeded');
        }

        return false;
    }
}

/**
 * TODOデータの検証
 * @param {Object} data - 検証するデータ
 * @returns {Boolean} 有効なデータかどうか
 */
function validateTodoData(data) {
    if (!data || typeof data !== 'object') {
        return false;
    }

    if (!Array.isArray(data.todos)) {
        return false;
    }

    if (typeof data.filter !== 'string') {
        return false;
    }

    // 各TODOアイテムの検証
    return data.todos.every(todo =>
        todo.id &&
        typeof todo.text === 'string' &&
        typeof todo.completed === 'boolean' &&
        typeof todo.createdAt === 'number' &&
        typeof todo.updatedAt === 'number'
    );
}

/**
 * localStorageの容量チェック
 * @returns {Boolean} 利用可能かどうか
 */
function checkStorageAvailable() {
    try {
        const testKey = '__storage_test__';
        localStorage.setItem(testKey, 'test');
        localStorage.removeItem(testKey);
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * すべてのTODOデータをクリア
 */
function clearAllData() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        return true;
    } catch (error) {
        console.error('Failed to clear todos from localStorage:', error);
        return false;
    }
}
