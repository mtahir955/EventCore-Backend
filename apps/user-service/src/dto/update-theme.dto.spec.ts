import { validate } from 'class-validator';
import { UpdateThemeDto } from './update-theme.dto';

describe('UpdateThemeDto', () => {
    it('should pass validation with valid theme "light"', async () => {
        const dto = new UpdateThemeDto();
        dto.theme = 'light';

        const errors = await validate(dto);
        expect(errors.length).toBe(0);
    });

    it('should pass validation with valid theme "dark"', async () => {
        const dto = new UpdateThemeDto();
        dto.theme = 'dark';

        const errors = await validate(dto);
        expect(errors.length).toBe(0);
    });

    it('should fail validation with invalid theme value', async () => {
        const dto = new UpdateThemeDto();
        (dto as any).theme = 'white';

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0].constraints).toHaveProperty('isIn');
    });

    it('should fail validation with empty theme', async () => {
        const dto = new UpdateThemeDto();
        (dto as any).theme = '';

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation with null theme', async () => {
        const dto = new UpdateThemeDto();
        (dto as any).theme = null;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation with undefined theme', async () => {
        const dto = new UpdateThemeDto();
        (dto as any).theme = undefined;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation with case-sensitive theme (Light)', async () => {
        const dto = new UpdateThemeDto();
        (dto as any).theme = 'Light';

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation with case-sensitive theme (DARK)', async () => {
        const dto = new UpdateThemeDto();
        (dto as any).theme = 'DARK';

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
    });
});

