export class QueryLogsDto {
    logType?: string;
    q?: string;
    take?: number = 100;
    skip?: number = 0;
    startDate?: string;
    endDate?: string;
}