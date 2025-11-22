import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface FileUploadResult {
    path: string;
    filename: string;
    originalName: string;
    mimetype: string;
    size: number;
}

@Injectable()
export class FileUploadService {
    private readonly logger = new Logger(FileUploadService.name);
    private readonly uploadDir: string;

    constructor(private readonly configService: ConfigService) {
        // Get upload directory from config or use default
        this.uploadDir = this.configService.get<string>('UPLOAD_DIR') || 
                        path.join(process.cwd(), 'uploads', 'tenants');
        
        // Ensure upload directory exists
        this.ensureUploadDirectory();
    }

    private ensureUploadDirectory(): void {
        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
            this.logger.log(`✅ Created upload directory: ${this.uploadDir}`);
        }
    }

    /**
     * Save a file to disk
     * @param file - Multer file object
     * @param subfolder - Optional subfolder (e.g., 'logos', 'banners')
     * @returns File upload result with path and metadata
     */
    async saveFile(file: { buffer: Buffer; originalname: string; mimetype: string; size: number }, subfolder?: string): Promise<FileUploadResult> {
        try {
            // Create subfolder if specified
            const targetDir = subfolder 
                ? path.join(this.uploadDir, subfolder)
                : this.uploadDir;

            // Ensure subfolder exists
            if (!fs.existsSync(targetDir)) {
                fs.mkdirSync(targetDir, { recursive: true });
            }

            // Generate unique filename
            const fileExtension = path.extname(file.originalname);
            const uniqueFilename = `${uuidv4()}${fileExtension}`;
            const filePath = path.join(targetDir, uniqueFilename);

            // Save file
            fs.writeFileSync(filePath, file.buffer);

            // Get relative path for storage in DB
            const relativePath = path.relative(process.cwd(), filePath).replace(/\\/g, '/');

            this.logger.log(`✅ File saved: ${relativePath}`);

            return {
                path: relativePath,
                filename: uniqueFilename,
                originalName: file.originalname,
                mimetype: file.mimetype,
                size: file.size,
            };
        } catch (error) {
            this.logger.error(`❌ Failed to save file: ${error.message}`, error.stack);
            throw new Error(`Failed to save file: ${error.message}`);
        }
    }

    /**
     * Delete a file from disk
     */
    async deleteFile(filePath: string): Promise<void> {
        try {
            const fullPath = path.isAbsolute(filePath) 
                ? filePath 
                : path.join(process.cwd(), filePath);

            if (fs.existsSync(fullPath)) {
                fs.unlinkSync(fullPath);
                this.logger.log(`✅ File deleted: ${filePath}`);
            }
        } catch (error) {
            this.logger.error(`❌ Failed to delete file: ${error.message}`);
            // Don't throw - file deletion failure shouldn't break the flow
        }
    }

    /**
     * Get full URL for a file path
     * For now returns relative path, later can be S3 URL
     */
    getFileUrl(filePath: string): string | null {
        if (!filePath) return null;
        
        // For local files, return relative path
        // Later this can be updated to return S3 URL
        const baseUrl = this.configService.get<string>('FILE_SERVER_URL') || '';
        return baseUrl ? `${baseUrl}/${filePath}` : `/${filePath}`;
    }
}

