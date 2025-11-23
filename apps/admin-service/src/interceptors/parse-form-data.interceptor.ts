import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * Interceptor to parse JSON strings in multipart/form-data
 * When frontend sends nested objects/arrays as JSON strings, this parses them
 * Also removes 'id' fields from nested objects and converts empty strings to undefined
 */
@Injectable()
export class ParseFormDataInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        
        // Only process multipart/form-data requests
        if (request.is('multipart/form-data') && request.body) {
            const body = request.body;
            
            // Fields that should be parsed as JSON (sent as strings from frontend)
            const jsonFields = ['privacyPolicies', 'faqs', 'aboutPage', 'enabledFeatures', 'settings', 'tags'];
            
            for (const field of jsonFields) {
                if (body[field] && typeof body[field] === 'string') {
                    try {
                        const parsed = JSON.parse(body[field]);
                        body[field] = parsed;
                    } catch (e) {
                        // If parsing fails, leave as is or set to undefined
                        if (body[field].trim() === '') {
                            delete body[field];
                        }
                    }
                }
            }
            
            // Remove 'id' fields from nested objects if present (not allowed in DTOs)
            if (Array.isArray(body.privacyPolicies)) {
                body.privacyPolicies = body.privacyPolicies.map((item: any) => {
                    if (item && typeof item === 'object') {
                        const { id, ...rest } = item;
                        return rest;
                    }
                    return item;
                });
            }
            
            if (Array.isArray(body.faqs)) {
                body.faqs = body.faqs.map((item: any) => {
                    if (item && typeof item === 'object') {
                        const { id, ...rest } = item;
                        return rest;
                    }
                    return item;
                });
            }
            
            // Convert empty strings to undefined for optional fields to pass validation
            // This helps when frontend sends empty strings instead of omitting fields
            const optionalStringFields = [
                'adminMiddleName', 'contactEmail', 'contactPhone', 'phoneCountryCode',
                'address', 'city', 'state', 'country', 'postalCode', 'nationalIdNumber',
                'companyName', 'registrationNumber', 'taxId', 'website', 'industry',
                'timezone', 'locale', 'currency', 'dateFormat', 'timeFormat',
                'billingEmail', 'logoUrl', 'bannerUrl', 'faviconUrl',
                'primaryColor', 'secondaryColor', 'termsAndConditions',
                'socialFacebook', 'socialTwitter', 'socialInstagram', 'socialYoutube',
                'notes', 'dbName', 'dbUsername', 'dbPassword', 'dbSmtp', 'customDomain'
            ];
            
            for (const field of optionalStringFields) {
                if (body[field] === '' || body[field] === null) {
                    delete body[field];
                }
            }
            
            // Ensure required admin fields are not empty strings
            const requiredAdminFields = ['adminEmail', 'adminPassword', 'adminFirstName', 'adminLastName', 'adminMobileNumber', 'adminUserName'];
            for (const field of requiredAdminFields) {
                if (body[field] === '' || body[field] === null) {
                    // Keep empty string to trigger validation error (better than undefined for required fields)
                    // But convert null to empty string for consistent validation
                    if (body[field] === null) {
                        body[field] = '';
                    }
                }
            }
        }
        
        return next.handle();
    }
}

