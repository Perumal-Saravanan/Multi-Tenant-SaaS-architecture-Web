import { Component, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="dashboard">
      <nav class="navbar">
        <div class="nav-content">
          <h1>Multi-Tenant SaaS</h1>
          <div class="nav-right">
            <span class="user-info">
              {{ currentUser()?.firstName }} {{ currentUser()?.lastName }}
              <span class="tenant-badge">{{ currentUser()?.tenantId?.substring(0, 8) }}</span>
            </span>
            @if (isAdmin()) {
              <span class="role-badge admin">Admin</span>
            }
            <button (click)="logout()" class="btn-logout">Logout</button>
          </div>
        </div>
      </nav>

      <div class="dashboard-content">
        <div class="welcome-section">
          <h2>Welcome back, {{ currentUser()?.firstName }}!</h2>
          <p>Manage your tasks and collaborate with your team</p>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">📋</div>
            <div class="stat-info">
              <h3>{{ totalTasks() }}</h3>
              <p>Total Tasks</p>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">✅</div>
            <div class="stat-info">
              <h3>{{ completedTasks() }}</h3>
              <p>Completed</p>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">⏳</div>
            <div class="stat-info">
              <h3>{{ pendingTasks() }}</h3>
              <p>Pending</p>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-info">
              <h3>{{ completionRate() }}%</h3>
              <p>Completion Rate</p>
            </div>
          </div>
        </div>

        <div class="actions">
          <a routerLink="/tasks" class="btn-primary">View All Tasks</a>
          @if (isAdmin()) {
            <a routerLink="/audit" class="btn-secondary">View Audit Logs</a>
          }
        </div>

        <div class="info-section">
          <h3>🎯 Multi-Tenant Features</h3>
          <ul>
            <li><strong>Tenant Isolation:</strong> All your data is automatically filtered by your tenant ID</li>
            <li><strong>Role-Based Access:</strong> Your role ({{ userRoles().join(', ') }}) determines what you can access</li>
            <li><strong>Audit Logging:</strong> All insert/delete operations are tracked in a separate database</li>
            <li><strong>JWT Authentication:</strong> Secure token-based authentication with custom tenant claims</li>
          </ul>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .dashboard {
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
    
    .nav-right {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .tenant-badge {
      background: rgba(255,255,255,0.2);
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-family: monospace;
    }
    
    .role-badge {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }
    
    .role-badge.admin {
      background: #ffd700;
      color: #333;
    }
    
    .btn-logout {
      background: rgba(255,255,255,0.2);
      color: white;
      border: 1px solid rgba(255,255,255,0.3);
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.3s;
    }
    
    .btn-logout:hover {
      background: rgba(255,255,255,0.3);
    }
    
    .dashboard-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    .welcome-section {
      margin-bottom: 40px;
    }
    
    .welcome-section h2 {
      color: #333;
      margin: 0 0 10px 0;
      font-size: 32px;
    }
    
    .welcome-section p {
      color: #666;
      font-size: 18px;
      margin: 0;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }
    
    .stat-card {
      background: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      display: flex;
      align-items: center;
      gap: 20px;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    
    .stat-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 5px 20px rgba(0,0,0,0.1);
    }
    
    .stat-icon {
      font-size: 48px;
    }
    
    .stat-info h3 {
      margin: 0 0 5px 0;
      font-size: 32px;
      color: #667eea;
    }
    
    .stat-info p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }
    
    .actions {
      display: flex;
      gap: 15px;
      margin-bottom: 40px;
    }
    
    .btn-primary, .btn-secondary {
      padding: 14px 28px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      transition: all 0.3s;
      display: inline-block;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    
    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }
    
    .btn-secondary {
      background: white;
      color: #667eea;
      border: 2px solid #667eea;
    }
    
    .btn-secondary:hover {
      background: #667eea;
      color: white;
    }
    
    .info-section {
      background: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    
    .info-section h3 {
      color: #333;
      margin: 0 0 20px 0;
    }
    
    .info-section ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    
    .info-section li {
      padding: 12px 0;
      border-bottom: 1px solid #eee;
      color: #666;
    }
    
    .info-section li:last-child {
      border-bottom: none;
    }
    
    .info-section strong {
      color: #667eea;
    }
  `]
})
export class DashboardComponent implements OnInit {
    currentUser = this.authService.currentUser;
    userRoles = this.authService.userRoles;
    isAdmin = this.authService.isAdmin;

    tasks = this.taskService.tasks;

    // Computed signals for statistics
    totalTasks = computed(() => this.tasks().length);
    completedTasks = computed(() => this.tasks().filter(t => t.isCompleted).length);
    pendingTasks = computed(() => this.tasks().filter(t => !t.isCompleted).length);
    completionRate = computed(() => {
        const total = this.totalTasks();
        return total > 0 ? Math.round((this.completedTasks() / total) * 100) : 0;
    });

    constructor(
        private authService: AuthService,
        private taskService: TaskService,
        private router: Router
    ) { }

    ngOnInit() {
        this.taskService.loadTasks().subscribe();
    }

    logout() {
        this.authService.logout();
    }
}
