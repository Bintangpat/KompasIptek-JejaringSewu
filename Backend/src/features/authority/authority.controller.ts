import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../../core/guards/jwt-auth.guard';
import { RolesGuard } from '../../core/guards/roles.guard';
import { Roles } from '../../core/decorators/roles.decorator';
import { CurrentUser } from '../../core/decorators/current-user.decorator';
import { AuthorityService } from './authority.service';
import { UpdatePekonCoordinatesDto } from './dto/update-pekon-coordinates.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('authority')
export class AuthorityController {
  constructor(private readonly authorityService: AuthorityService) {}

  @Roles(Role.ADMIN_BAPPERIDA, Role.ADMIN_BUMDES, Role.SUPER_ADMIN)
  @Get('bapperida/regional-overview')
  async getRegionalOverview() {
    return this.authorityService.getRegionalOverview();
  }

  @Roles(Role.ADMIN_BAPPERIDA, Role.ADMIN_BUMDES, Role.SUPER_ADMIN)
  @Get('bapperida/stunting-map')
  async getStuntingMap() {
    return this.authorityService.getStuntingMap();
  }

  @Roles(Role.ADMIN_BAPPERIDA, Role.ADMIN_BUMDES, Role.SUPER_ADMIN)
  @Get('bapperida/spk-radar')
  async getSpkRadar() {
    return this.authorityService.getSpkRadar();
  }

  @Roles(Role.ADMIN_BAPPERIDA, Role.ADMIN_BUMDES, Role.SUPER_ADMIN)
  @Patch('pekon/:id/coordinates')
  async updatePekonCoordinates(
    @Param('id', ParseUUIDPipe) pekonId: string,
    @Body() dto: UpdatePekonCoordinatesDto,
    @CurrentUser() user: { userId: string; role: Role; pekonId?: string },
  ) {
    return this.authorityService.updatePekonCoordinates(pekonId, dto, user);
  }
}
