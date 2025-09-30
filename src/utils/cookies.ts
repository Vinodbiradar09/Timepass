const options = {
    httpOnly: true,
    secure: true,
}

export {options};


export interface Details {
    title?: string,
    description?: string,
    status?: Status,
    priority?: Priority,
    dueDate?: Date,
    completedAt? : Date,
}

enum Status {
    PENDING,
    IN_PROGRESS,
    DONE,
}

enum Priority {
    LOW,
    MEDIUM,
    HIGH
}