
import { repl } from '@nestjs/core';
import { AuthModule } from './auth.module';

async function bootstrap() {
  const replServer = await repl(AuthModule);
  replServer.setupHistory(".nestjs_repl_history", (err) => {
    if (err) {
      console.error(err);
    }
  });
}
bootstrap();
