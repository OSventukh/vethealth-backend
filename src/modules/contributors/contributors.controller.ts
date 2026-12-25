import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { RolesSerializerInterceptor } from '@/modules/auth/interceptors/roles-serializer.interceptor';
import { Roles } from '@/roles/decorators/roles.decorator';
import { RoleEnum } from '@/roles/roles.enum';
import { ContributorsService } from './contributors.service';
import { CreateContributorDto } from './dto/create-contributor.dto';
import { UpdateContributorDto } from './dto/update-contributor.dto';
import { ContributorEntity } from './entities/contributor.entity';

@ApiTags('Contributors')
@Controller('contributors')
@UseInterceptors(RolesSerializerInterceptor)
export class ContributorsController {
  constructor(private readonly contributorsService: ContributorsService) {}

  @Roles(RoleEnum.SuperAdmin, RoleEnum.Admin)
  @Post()
  create(@Body() dto: CreateContributorDto): Promise<ContributorEntity> {
    return this.contributorsService.create(dto);
  }

  @Get()
  getAll(): Promise<ContributorEntity[]> {
    return this.contributorsService.findAll();
  }

  @Get(':id')
  getOne(@Param('id', ParseUUIDPipe) id: string): Promise<ContributorEntity> {
    return this.contributorsService.findOne(id);
  }

  @Roles(RoleEnum.SuperAdmin, RoleEnum.Admin)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateContributorDto,
  ): Promise<ContributorEntity> {
    return this.contributorsService.update(id, dto);
  }

  @Roles(RoleEnum.SuperAdmin, RoleEnum.Admin)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.contributorsService.delete(id);
  }
}
