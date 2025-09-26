import { Body, Controller, Get, Header, Post, Query, StreamableFile, UseGuards } from "@nestjs/common";
import { EventPattern, MessagePattern, Payload } from "@nestjs/microservices";
import { ActivityLogService } from "./activity-log.service";
import { createReadStream } from "fs";
import { QueryLogsDto } from "./dto";
import { Accessible, AccessLevelGuard, AccessLevels, AuthGuard, Levels } from "@lib/microservice-auth";


@Controller("activity-logs")
@UseGuards(AuthGuard)
@UseGuards(AccessLevelGuard)
export class ActivityLogController {

    constructor(
        private readonly activityLogService: ActivityLogService
    ) { }

    @MessagePattern({ cmd: 'write-logs' })
    async writeLogs(@Payload() data: any) {
        return await this.activityLogService.writeLogs(data)
    }

    @EventPattern('write-logs-async')
    async writeLogsAsync(@Payload() data: any) {
        return await this.activityLogService.writeLogs(data)
    }

    @Get('')
    @AccessLevels([Levels.MANAGE_ACTIVITY_LOGS])
    async getActivityLogs(
        @Query('skip') skip = 0,
        @Query('take') take = 100,
        @Query('q') q = '',
        @Query('logType') logType: 'auth' | 'demands' | 'validations' | 'create' | 'update' | 'delete',
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return await this.activityLogService.queryLogs({
            logType,
            q,
            skip,
            take,
            startDate,
            endDate
        });
    }

    @Post('download/xlsx')
    @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    @Header('Content-Disposition', 'attachment; filename="journaux.xlsx"')
    async getLogsAsExcel(@Body() params: QueryLogsDto): Promise<any> {
      const filename = await this.activityLogService.getLogsAsExcel(params);
      const file = createReadStream(`/tmp/${filename}`);
      return new StreamableFile(file);
    }
  
    @Post('download/pdf')
    @Header('Content-Type', 'application/pdf')
    @Header('Content-Disposition', 'attachment; filename="journaux.pdf"')
    @Accessible()
    async getLogsAsPDF(@Body() params: QueryLogsDto): Promise<any> {
      const filename = await this.activityLogService.getLogsAsPDF(params);
      const file = createReadStream(`/tmp/${filename}`);
      return new StreamableFile(file);
    }

    // we listen to this event from the core service
    // the event is originated from the postgres trigger. we then check the table and operation and react to it
    @EventPattern("trigger.event")
    async addUserInfoToActivityLog(@Payload() payload: { schema: string, table: string, operation: string, data: any }) {
        return await this.activityLogService.handleTriggerEvent(payload);
    }
}