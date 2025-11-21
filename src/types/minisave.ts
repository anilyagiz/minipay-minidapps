export interface Stake {
    amount: string;
    startTime: number;
    lastClaimTime: number;
    isLocked: boolean;
    unlockTime: number;
}

export interface UserStats {
    totalStaked: string;
    totalEarned: string;
    referralEarnings: string;
    referrer: string;
    referralCount: number;
}

export interface SavingsCircle {
    id: number;
    creator: string;
    name: string;
    monthlyAmount: string;
    duration: number;
    memberCount: number;
    maxMembers: number;
    currentRound: number;
    isActive: boolean;
    members: string[];
}

export interface StakingStats {
    flexibleAPY: number;
    lockedAPY: number;
    totalStaked: string;
    totalRewardsPaid: string;
    lockDuration: number;
}
