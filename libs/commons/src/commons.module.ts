import {Module} from '@nestjs/common';
import {CommonsService} from './commons.service';
import {EmailService} from './services/email.service';

@Module({
    providers: [CommonsService, EmailService],
    exports: [CommonsService, EmailService],
})
export class CommonsModule {
}
