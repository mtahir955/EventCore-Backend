import { createParamDecorator, ExecutionContext, BadRequestException } from '@nestjs/common';

export const Tenant = createParamDecorator(
    (data: unknown, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        const tenantId = request.headers['x-tenant-id'];
        if (!tenantId) throw new BadRequestException('Missing X-Tenant-ID header');
        return tenantId;
    },
);
