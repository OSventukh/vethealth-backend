import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostEntity } from '@/modules/posts/entities/post.entity';
import { ContributorsController } from './contributors.controller';
import { ContributorsService } from './contributors.service';
import { ContributorEntity } from './entities/contributor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ContributorEntity, PostEntity])],
  controllers: [ContributorsController],
  providers: [ContributorsService],
})
export class ContributorsModule {}
