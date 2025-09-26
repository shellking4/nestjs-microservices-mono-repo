import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StoreService {
    constructor(
        @Inject(CACHE_MANAGER)
        private cacheManager: Cache,
        private readonly configService: ConfigService
    ) { }

    get storeInstance() {
        return this.cacheManager;
    }

    async get(key: string) {
        return await this.cacheManager.get(key);
    }

    async set(key: string, value: any, customTTL?: number) {
        return await this.cacheManager.set(
            key,
            value,
            { ttl: (() => {
                if (customTTL !== undefined) {
                    return customTTL;
                }
                if (customTTL === null) {
                    return null;
                }
                return this.configService.get('CACHE_TTL');
            })()} as any
        )
    }

    async delete(key: string) {
        return await this.cacheManager.del(key);
    }

    async clear() {
        return await this.cacheManager.reset();
    }
}
