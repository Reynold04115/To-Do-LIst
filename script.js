class KanbanBoard {
    constructor() {
        this.tasks = [];
        this.boardElement = document.querySelector('.kanban-board');
        this.formElement = document.getElementById('add-task-form');
        this.inputElement = document.getElementById('task-input');
        
        this.STORAGE_KEY = 'nexus_kanban_tasks';
        
        this.init();
    }

    init() {
        this.loadTasks();
        this.bindEvents();
        this.render();
    }

   

    async loadTasks() {
        
        const storedTasks = localStorage.getItem(this.STORAGE_KEY);
        if (storedTasks) {
            this.tasks = JSON.parse(storedTasks);
        } else {
            this.tasks = [
                { id: this.generateId(), content: 'Initialize core mainframe', status: 'todo' },
                { id: this.generateId(), content: 'Bypass security firewalls', status: 'in-progress' }
            ];
            await this.saveTasks();
        }
        this.render();
    }

    async saveTasks() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.tasks));
        this.updateCounts();

        
    }

    async addTask(content) {
        const newTask = {
            id: this.generateId(),
            content: content,
            status: 'todo'
        };
        this.tasks.push(newTask);
        await this.saveTasks();
        this.render();
    }

    async deleteTask(taskId) {
        
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        await this.saveTasks();
        
        
        this.render();
    }

    async updateTaskStatus(taskId, newStatus) {
        const taskIndex = this.tasks.findIndex(t => t.id === taskId);
        if (taskIndex > -1) {
            this.tasks[taskIndex].status = newStatus;
            await this.saveTasks();
        }
    }

    generateId() {
        return 'sys_' + Math.random().toString(36).substring(2, 9);
    }



    render() {
        document.querySelectorAll('.task-list').forEach(list => list.innerHTML = '');

        this.tasks.forEach(task => {
            const column = document.querySelector(`.column[data-status="${task.status}"] .task-list`);
            if (column) {
                const taskElement = this.createTaskElement(task);
                column.appendChild(taskElement);
            }
        });

        this.updateCounts();
    }

    createTaskElement(task) {
        const div = document.createElement('div');
        div.classList.add('task');
        div.setAttribute('draggable', 'true');
        div.dataset.id = task.id;
        
       
        div.innerHTML = `
            <span class="task-content">${task.content}</span>
            <button class="delete-btn" aria-label="Delete Task">&times;</button>
        `;
        
        return div;
    }

    updateCounts() {
        const columns = ['todo', 'in-progress', 'done'];
        columns.forEach(status => {
            const count = this.tasks.filter(t => t.status === status).length;
            const countElement = document.querySelector(`.column[data-status="${status}"] .task-count`);
            if (countElement) countElement.textContent = count;
        });
    }



    bindEvents() {
        // Form submission
        this.formElement.addEventListener('submit', (e) => {
            e.preventDefault();
            const content = this.inputElement.value.trim();
            if (content) {
                this.addTask(content);
                this.inputElement.value = '';
            }
        });

       
        this.boardElement.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-btn')) {
                const taskElement = e.target.closest('.task');
                const taskId = taskElement.dataset.id;
                this.deleteTask(taskId);
            }
        });

        // Event Delegation for Drag and Drop
        this.boardElement.addEventListener('dragstart', this.handleDragStart.bind(this));
        this.boardElement.addEventListener('dragend', this.handleDragEnd.bind(this));
        
        const taskLists = document.querySelectorAll('.task-list');
        taskLists.forEach(list => {
            list.addEventListener('dragover', this.handleDragOver.bind(this));
            list.addEventListener('dragenter', this.handleDragEnter.bind(this));
            list.addEventListener('dragleave', this.handleDragLeave.bind(this));
            list.addEventListener('drop', this.handleDrop.bind(this));
        });
    }

    
    
    handleDragStart(e) {
        if (e.target.classList.contains('task')) {
            e.target.classList.add('dragging');
            e.dataTransfer.setData('text/plain', e.target.dataset.id);
            e.dataTransfer.effectAllowed = 'move';
        }
    }

    handleDragEnd(e) {
        if (e.target.classList.contains('task')) {
            e.target.classList.remove('dragging');
            document.querySelectorAll('.task-list').forEach(list => {
                list.classList.remove('drag-over');
            });
        }
    }

    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        const taskList = e.currentTarget;
        const draggingElement = document.querySelector('.dragging');
        if (!draggingElement) return;

        const afterElement = this.getDragAfterElement(taskList, e.clientY);
        if (afterElement == null) {
            taskList.appendChild(draggingElement);
        } else {
            taskList.insertBefore(draggingElement, afterElement);
        }
    }

    handleDragEnter(e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
    }

    handleDragLeave(e) {
        if (e.currentTarget.contains(e.relatedTarget)) return;
        e.currentTarget.classList.remove('drag-over');
    }

    async handleDrop(e) {
        e.preventDefault();
        const taskList = e.currentTarget;
        taskList.classList.remove('drag-over');

        const taskId = e.dataTransfer.getData('text/plain');
        const newStatus = taskList.closest('.column').dataset.status;
        
        await this.updateTaskStatus(taskId, newStatus);
        await this.syncArrayWithDOM();
    }

    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.task:not(.dragging)')];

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

    async syncArrayWithDOM() {
        const updatedTasks = [];
        document.querySelectorAll('.column').forEach(column => {
            const status = column.dataset.status;
            const tasksInColumn = column.querySelectorAll('.task');
            
            tasksInColumn.forEach(taskNode => {
                const id = taskNode.dataset.id;
                const originalTask = this.tasks.find(t => t.id === id);
                if (originalTask) {
                    originalTask.status = status;
                    updatedTasks.push(originalTask);
                }
            });
        });
        
        this.tasks = updatedTasks;
        await this.saveTasks();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new KanbanBoard();
});