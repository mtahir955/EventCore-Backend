import {Module} from '@nestjs/common';
import {HttpModule} from '@nestjs/axios';
import {ConfigModule} from '@nestjs/config';
import {GatewayController} from "./controllers/gateway.controller";
import {GatewayService} from "./services/gateway.service";

@Module({
    imports: [ConfigModule.forRoot({
        isGlobal: true, // ✅ makes ConfigService available everywhere
    }), HttpModule,], controllers: [GatewayController], providers: [GatewayService],
})
export class GatewayServiceModule {
}
