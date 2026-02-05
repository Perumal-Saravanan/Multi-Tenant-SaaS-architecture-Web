import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { TaskRequest } from '../../core/models/models';

@Component({
    selector: 'app-tasks',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    template: `
    <div class="tasks-page">
      <nav class="navbar">
        <div class="nav-content">
          <h1>Task Management</h1>
          <a routerLink="/dashboard" class="btn-back">← Back to Dashboard</a>
        </div>
      </nav>

      <div class="tasks-content">
        <div class="tasks-header">
          <h2>My Tasks</h2>
          <button (click)="showNewTaskForm = !showNewTaskForm" class="btn-primary">
            {{ showNewTaskForm ? 'Cancel' : '+ New Task' }}
          </button>
        </div>

        @if (showNewTaskForm) {
          <div class="task-form-card">
            <h3>Create New Task</h3>
            <form (ngSubmit)="createTask()">
              <div class="form-group">
                <label>Title *</label>
                <input type="text" [(ngModel)]="newTask.title" name="title" required />
              </div>
              
              <div class="form-group">
                <label>Description</label>
                <textarea [(ngModel)]="newTask.description" name="description" rows="3"></textarea>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label>Priority</label>
                  <select [(ngModel)]="newTask.priority" name="priority">
                    <option [value]="1">Low</option>
                    <option [value]="2">Medium</option>
                    <option [value]="3">High</option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label>Due Date</label>
                  <input type="date" [(ngModel)]="newTask.dueDate" name="dueDate" />
                </div>
              </div>
              
              <button type="submit" class="btn-primary" [disabled]="!newTask.title">
                Create Task
              </button>
            </form>
          </div>
        }

        @if (loading()) {
          <div class="loading">Loading tasks...</div>
        }

        @if (error()) {
          <div class="error-message">{{ error() }}</div>
        }

        <div class="tasks-grid">
          @for (task of tasks(); track task.id) {
            <div class="task-card" [class.completed]="task.isCompleted">
              <div class="task-header">
                <h3>{{ task.title }}</h3>
                <span class="priority-badge" [class]="'priority-' + task.priority">
                  {{ getPriorityLabel(task.priority) }}
                </span>
              </div>
              
              @if (task.description) {
                <p class="task-description">{{ task.description }}</p>
              }
              
              <div class="task-meta">
                <span>👤 {{ task.assignedToName }}</span>
                @if (task.dueDate) {
                  <span>📅 {{ formatDate(task.dueDate) }}</span>
                }
              </div>
              
              <div class="task-actions">
                <button 
                  (click)="toggleComplete(task.id)" 
                  class="btn-toggle"
                  [class.completed]="task.isCompleted"
                >
                  {{ task.isCompleted ? '✓ Completed' : 'Mark Complete' }}
                </button>
                
                @if (isManager()) {
                  <button (click)="deleteTask(task.id)" class="btn-delete">
                    🗑️ Delete
                  </button>
                }
              </div>
            </div>
          } @empty {
            <div class="empty-state">
              <div class="empty-icon">📝</div>
              <h3>No tasks yet</h3>
              <p>Create your first task to get started!</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
    styles: [`
    .tasks-page {
      min-height: 100vh;
      background: #f5f7fa;
    }
    
    .navbar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px 0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .nav-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .nav-content h1 {
      margin: 0;
      font-size: 24px;
    }
    
    .btn-back {
      background: rgba(255,255,255,0.2);
      color: white;
      padding: 8px 16px;
      border-radius: 6px;
      text-decoration: none;
      transition: all 0.3s;
    }
    
    .btn-back:hover {
      background: rgba(255,255,255,0.3);
    }
    
    .tasks-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    .tasks-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }
    
    .tasks-header h2 {
      margin: 0;
      color: #333;
      font-size: 28px;
    }
    
    .task-form-card {
      background: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      margin-bottom: 30px;
    }
    
    .task-form-card h3 {
      margin: 0 0 20px 0;
      color: #333;
    }
    
    .form-group {
      margin-bottom: 20px;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    
    label {
      display: block;
      margin-bottom: 8px;
      color: #555;
      font-weight: 500;
    }
    
    input, textarea, select {
      width: 100%;
      padding: 12px;
      border: 2px solid #e0e0e0;
      border-radius: 6px;
      font-size: 14px;
      box-sizing: border-box;
      font-family: inherit;
    }
    
    input:focus, textarea:focus, select:focus {
      outline: none;
      border-color: #667eea;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }
    
    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }
    
    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    .tasks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }
    
    .task-card {
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      transition: all 0.3s;
      border-left: 4px solid #667eea;
    }
    
    .task-card.completed {
      opacity: 0.7;
      border-left-color: #4caf50;
    }
    
    .task-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 5px 20px rgba(0,0,0,0.1);
    }
    
    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      margin-bottom: 12px;
    }
    
    .task-header h3 {
      margin: 0;
      color: #333;
      font-size: 18px;
      flex: 1;
    }
    
    .priority-badge {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }
    
    .priority-badge.priority-1 {
      background: #e3f2fd;
      color: #1976d2;
    }
    
    .priority-badge.priority-2 {
      background: #fff3e0;
      color: #f57c00;
    }
    
    .priority-badge.priority-3 {
      background: #ffebee;
      color: #c62828;
    }
    
    .task-description {
      color: #666;
      margin: 0 0 16px 0;
      line-height: 1.5;
    }
    
    .task-meta {
      display: flex;
      gap: 15px;
      margin-bottom: 16px;
      font-size: 14px;
      color: #888;
    }
    
    .task-actions {
      display: flex;
      gap: 10px;
    }
    
    .btn-toggle, .btn-delete {
      flex: 1;
      padding: 10px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }
    
    .btn-toggle {
      background: #f0f0f0;
      color: #333;
    }
    
    .btn-toggle.completed {
      background: #4caf50;
      color: white;
    }
    
    .btn-toggle:hover {
      transform: scale(1.05);
    }
    
    .btn-delete {
      background: #ffebee;
      color: #c62828;
    }
    
    .btn-delete:hover {
      background: #c62828;
      color: white;
    }
    
    .empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: 60px 20px;
    }
    
    .empty-icon {
      font-size: 64px;
      margin-bottom: 20px;
    }
    
    .empty-state h3 {
      color: #333;
      margin: 0 0 10px 0;
    }
    
    .empty-state p {
      color: #666;
      margin: 0;
    }
    
    .loading, .error-message {
      text-align: center;
      padding: 20px;
      margin-bottom: 20px;
    }
    
    .error-message {
      background: #ffebee;
      color: #c62828;
      border-radius: 6px;
    }
  `]
})
export class TasksComponent implements OnInit {
    tasks = this.taskService.tasks;
    loading = this.taskService.loading;
    error = this.taskService.error;
    isManager = this.authService.isManager;

    showNewTaskForm = false;
    newTask: TaskRequest = {
        title: '',
        description: '',
        priority: 2,
        dueDate: ''
    };

    constructor(
        private taskService: TaskService,
        private authService: AuthService
    ) { }

    ngOnInit() {
        this.taskService.loadTasks().subscribe();
    }

    createTask() {
        if (!this.newTask.title) return;

        this.taskService.createTask(this.newTask).subscribe({
            next: () => {
                this.newTask = { title: '', description: '', priority: 2, dueDate: '' };
                this.showNewTaskForm = false;
            }
        });
    }

    toggleComplete(id: number) {
        this.taskService.toggleComplete(id).subscribe();
    }

    deleteTask(id: number) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.taskService.deleteTask(id).subscribe();
        }
    }

    getPriorityLabel(priority: number): string {
        return ['Low', 'Medium', 'High'][priority - 1] || 'Medium';
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString();
    }
}
