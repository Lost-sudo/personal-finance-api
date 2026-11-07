import {
  Body,
  Controller,
  Get,
  Patch,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type.js';
import {
  apiResponseSchema,
  userSchema,
} from '../../common/swagger/api-response.schema.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { successResponse } from '../../common/utils/api-response.js';
import { toSafeUser } from '../../common/utils/safe-user.js';
import {
  updateProfileSchema,
  type UpdateProfileDto,
} from './dto/update-profile.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({
    summary: 'Get the current user',
    description:
      'Returns the safe profile of the authenticated user. Ownership is derived from the access token; no user id is accepted.',
  })
  @ApiResponse({
    status: 200,
    description: 'Current user successfully retrieved.',
    schema: apiResponseSchema(userSchema),
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @Get('me')
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    const current = await this.usersService.findById(user.id);

    // The guard already proved the user is active; re-check for races.
    if (!current || !current.isActive) {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    return successResponse(toSafeUser(current));
  }

  @ApiOperation({
    summary: 'Update the current user profile',
    description:
      'Updates the authenticated user’s editable profile fields (first and last name only). Ownership is derived from the access token; the strict DTO rejects read-only fields such as email, id, status, and dates.',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile updated.',
    schema: apiResponseSchema(userSchema),
  })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @Patch('me')
  async updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(updateProfileSchema)) dto: UpdateProfileDto,
  ) {
    const updated = await this.usersService.updateMe(user.id, dto);

    return successResponse(toSafeUser(updated));
  }
}
