import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
@Injectable()
export class UserFilterInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const role = request.headers?.role; // Récupérer le rôle
    return next.handle().pipe(
      map((data) => {
        const filterUser = (user: any) => {
          if (role === 'admin') {
            return {
              email: user.email,
              role: user.role,
              createdAt: user.createdAt,
              updatedAt: user.updatedAt,
            };
          }
          if (role === 'client') {
            return { email: user.email };
          }
          return user;
        };
        if (Array.isArray(data)) {
          return data.map(filterUser);
        }
        console.log('data', data);
        return filterUser(data);
      }),
    );
  }
}
