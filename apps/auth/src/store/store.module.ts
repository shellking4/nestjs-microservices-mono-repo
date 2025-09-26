import { Global, Module } from '@nestjs/common';
import { redisStore } from 'cache-manager-redis-store';
import { CacheModule, CacheStore } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StoreService } from './store.service';

@Global()
@Module({
    imports: [
        CacheModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            isGlobal: true,
            useFactory: async (configService: ConfigService) => {
                const store = await redisStore({
                    socket: {
                        host: configService.get('REDIS_HOST'),
                        port: configService.get<number>('REDIS_PORT'),
                    },
                });
                return {
                    store: store as unknown as CacheStore,
                    ttl: configService.get<number>('CACHE_TTL'),
                };
            },
        }),
    ],
    providers: [
        StoreService,
    ],
    exports: [
        StoreService
    ]
})
export class StoreModule { }
