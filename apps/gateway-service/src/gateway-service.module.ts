import {Module} from '@nestjs/common';
import {HttpModule} from '@nestjs/axios';
import {ConfigModule} from '@nestjs/config';
import {GatewayController} from "./controllers/gateway.controller";
import {GatewayService} from "./services/gateway.service";
import {DocsController} from "./controllers/docs.controller";
import {CommonsModule} from '@app/commons';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true, // ✅ makes ConfigService available everywhere
        }), 
        HttpModule,
        CommonsModule,
    ], 
    controllers: [DocsController, GatewayController], // DocsController first to handle /docs routes 
    providers: [GatewayService],
})
export class GatewayServiceModule {
}
