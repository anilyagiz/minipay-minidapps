import { utils } from "ethers";

export function formatCUSD(weiAmount: string): string {
    try {
        return parseFloat(utils.formatEther(weiAmount)).toFixed(2);
    } catch {
        return "0.00";
    }
}

export function parseCUSD(amount: string): string {
    return utils.parseEther(amount).toString();
}

export function shortenAddress(address: string): string {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
}

export function getTaskTypeColor(taskType: number): string {
    const colors = [
        "#4CAF50", // SURVEY - green
        "#2196F3", // SOCIAL_MEDIA - blue
        "#FF9800", // APP_TEST - orange
        "#9C27B0", // DATA_LABELING - purple
        "#F44336", // PHOTO_VIDEO - red
        "#00BCD4", // REFERRAL - cyan
    ];
    return colors[taskType] || "#757575";
}
