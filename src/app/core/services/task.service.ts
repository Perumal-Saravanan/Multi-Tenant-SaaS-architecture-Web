import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Task, TaskRequest } from '../models/models';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class TaskService {
    // Signals for reactive state management
    readonly tasks = signal<Task[]>([]);
    readonly loading = signal<boolean>(false);
    readonly error = signal<string | null>(null);

    constructor(private http: HttpClient) { }

    loadTasks() {
        this.loading.set(true);
        this.error.set(null);

        return this.http.get<Task[]>(`${environment.apiUrl}/tasks`)
            .pipe(
                tap({
                    next: (tasks) => {
                        this.tasks.set(tasks);
                        this.loading.set(false);
                    },
                    error: (err) => {
                        this.error.set(err.message);
                        this.loading.set(false);
                    }
                })
            );
    }

    createTask(task: TaskRequest) {
        this.loading.set(true);
        return this.http.post<Task>(`${environment.apiUrl}/tasks`, task)
            .pipe(
                tap({
                    next: (newTask) => {
                        this.tasks.update(tasks => [...tasks, newTask]);
                        this.loading.set(false);
                    },
                    error: (err) => {
                        this.error.set(err.message);
                        this.loading.set(false);
                    }
                })
            );
    }

    updateTask(id: number, task: TaskRequest) {
        this.loading.set(true);
        return this.http.put(`${environment.apiUrl}/tasks/${id}`, task)
            .pipe(
                tap({
                    next: () => {
                        this.loadTasks().subscribe();
                    },
                    error: (err) => {
                        this.error.set(err.message);
                        this.loading.set(false);
                    }
                })
            );
    }

    toggleComplete(id: number) {
        return this.http.patch(`${environment.apiUrl}/tasks/${id}/complete`, {})
            .pipe(
                tap({
                    next: () => {
                        this.tasks.update(tasks =>
                            tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t)
                        );
                    },
                    error: (err) => {
                        this.error.set(err.message);
                    }
                })
            );
    }

    deleteTask(id: number) {
        this.loading.set(true);
        return this.http.delete(`${environment.apiUrl}/tasks/${id}`)
            .pipe(
                tap({
                    next: () => {
                        this.tasks.update(tasks => tasks.filter(t => t.id !== id));
                        this.loading.set(false);
                    },
                    error: (err) => {
                        this.error.set(err.message);
                        this.loading.set(false);
                    }
                })
            );
    }
}
