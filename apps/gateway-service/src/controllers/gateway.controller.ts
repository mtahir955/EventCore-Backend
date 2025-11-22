import {All, Controller, Req, Res} from '@nestjs/common';
import type {Request, Response} from 'express';
import {GatewayService} from '../services/gateway.service';

@Controller()
export class GatewayController {
    constructor(private readonly gatewayService: GatewayService) {
    }

    // @All('*') async proxy(@Req() req: Request, @Res() res: Response) {
    //     try {
    //         const data = await this.gatewayService.forwardRequest(req);
    //         res.status(200).send(data);
    //     } catch (err: any) {
    //         res.status(500).send({message: err.message});
    //     }
    // }

    @All('*')
    async proxy(@Req() req: Request, @Res() res: Response) {
        // Skip docs routes - handled by DocsController
        // Only block /api (Swagger docs route), not /api/v1/... (API routes)
        if (req.path.startsWith('/docs') || req.path === '/api') {
            return res.status(404).json({ message: 'Route not found' });
        }

        try {
            const result = await this.gatewayService.forwardRequest(req);

            // Forward status code from downstream service
            res.status(result.statusCode || 200).send(result.data ?? result);
        } catch (err: any) {

            // If downstream returns an HttpException-like object
            const status = err.status || err.statusCode || 500;
            const message = err.message || 'Internal server error';

            res.status(status).send({
                statusCode: status,
                message: message,
            });
        }
    }

}
