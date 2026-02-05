// Task Models
export interface Task {
    id: number;
    title: string;
    description?: string;
    isCompleted: boolean;
    dueDate?: string;
    priority: number;
    categoryId?: number;
    categoryName: string;
    assignedToName: string;
    createdAt: string;
}

export interface TaskRequest {
    title: string;
    description?: string;
    dueDate?: string;
    priority: number;
    categoryId?: number;
}
