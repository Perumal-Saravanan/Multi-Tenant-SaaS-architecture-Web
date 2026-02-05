// Audit Models
export interface AuditLog {
    id: number;
    entityType: string;
    entityId: string;
    action: string;
    userId: string;
    userName: string;
    tenantId: string;
    timestamp: string;
    changes?: string;
}
