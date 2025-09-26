export interface RabbitMQConfig {
    urls: string[];
    queue: string;
    queueOptions?: {
        durable?: boolean;
    };
}

export interface TcpConfig {
    host: string;
    port: number;
}

export interface HttpOptions {
    url: string;
    headers?: Record<string, string>;
}

export interface TokenExtractConfig {
    header: string;  // e.g., 'authorization', 'x-auth-token'
    type?: string;   // e.g., 'Bearer', 'Token', etc. - if not provided, full header value is used
    scheme?: 'prefix' | 'full';  // how to interpret the type - defaults to 'prefix'
}

export type PatternType = 'http' | 'microservice';

export type TransportType = 'tcp' | 'rabbitmq';

export interface AuthOptions {
    type: PatternType;
    httpOptions?: HttpOptions;
    microserviceOptions?: {
        type: TransportType;
        transport?: {
            tcp?: TcpConfig;
            rabbitmq?: RabbitMQConfig;
        };
        validateTokenCommand?: string;
    }
    tokenExtract?: TokenExtractConfig;
    timeout?: number;
}