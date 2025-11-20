export enum TaskType {
    SURVEY = 0,
    SOCIAL_MEDIA = 1,
    APP_TEST = 2,
    DATA_LABELING = 3,
    PHOTO_VIDEO = 4,
    REFERRAL = 5,
}

export interface Task {
    id: number;
    creator: string;
    title: string;
    description: string;
    reward: string; // in wei
    totalBudget: string;
    remainingBudget: string;
    maxCompletions: number;
    completedCount: number;
    isActive: boolean;
    taskType: TaskType;
    verificationData: string;
}

export interface TaskCompletion {
    user: string;
    taskId: number;
    timestamp: number;
    proof: string;
    verified: boolean;
    paid: boolean;
}

export interface UserStats {
    tasksCompleted: number;
    totalEarned: string;
    referralCount: number;
    referrer: string;
}

export const TaskTypeLabels: Record<TaskType, string> = {
    [TaskType.SURVEY]: "Survey",
    [TaskType.SOCIAL_MEDIA]: "Social Media",
    [TaskType.APP_TEST]: "App Test",
    [TaskType.DATA_LABELING]: "Data Labeling",
    [TaskType.PHOTO_VIDEO]: "Photo/Video",
    [TaskType.REFERRAL]: "Referral",
};

export const TaskTypeRewards: Record<TaskType, string> = {
    [TaskType.SURVEY]: "0.5",
    [TaskType.SOCIAL_MEDIA]: "0.3",
    [TaskType.APP_TEST]: "1.0",
    [TaskType.DATA_LABELING]: "0.1",
    [TaskType.PHOTO_VIDEO]: "2.0",
    [TaskType.REFERRAL]: "1.0",
};
