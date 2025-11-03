import {All, Controller, Req, Res} from '@nestjs/common';
import type {Request, Response} from 'express';
import {GatewayService} from '../services/gateway.service';

@Controller()
export class GatewayController {
    constructor(private readonly gatewayService: GatewayService) {
    }

    @All('*') async proxy(@Req() req: Request, @Res() res: Response) {
        try {
            const data = await this.gatewayService.forwardRequest(req);
            res.status(200).send(data);
        } catch (err: any) {
            res.status(500).send({message: err.message});
        }
    }
}
