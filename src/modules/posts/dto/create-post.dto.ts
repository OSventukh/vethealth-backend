import {
  IsString,
  IsOptional,
  Validate,
  IsArray,
  IsNotEmpty,
  ValidateNested,
  IsDateString,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PostStatusEntity } from '@/statuses/entities/post-status.entity';
import { FileEntity } from '@/modules/files/entities/file.entity';
import { CategoryEntity } from '@/modules/categories/entities/category.entity';
import { Transform, Type } from 'class-transformer';
import { ContributorEntity } from '@/modules/contributors/entities/contributor.entity';
import { TopicEntity } from '@/modules/topics/entities/topic.entity';
import { UserEntity } from '@/modules/users/entities/user.entity';
import { IsExist } from '@/utils/validators/is-exist.validator';
import { ERROR_MESSAGE } from '@/utils/constants/errors';
import { IsNotExist } from '@/utils/validators/is-not-exist.validator';
import { stringToSlugTransform } from '@/utils/transformers/slug-transform';
import { CreateMetadataDto } from '@/modules/metadata/dto/create-metadata.dto';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export class CreatePostDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @Validate(IsNotExist, ['PostEntity'], {
    message: ERROR_MESSAGE.TITLE_MUST_BE_UNIQUE,
  })
  title: string;

  @ApiProperty()
  @IsString()
  content: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  @Transform(({ obj }) => stringToSlugTransform(obj.slug))
  @Validate(IsNotExist, ['PostEntity'], {
    message: ERROR_MESSAGE.SLUG_MUST_BE_UNIQUE,
  })
  slug?: string;

  @ApiProperty()
  @Type(() => UserEntity)
  author: UserEntity;

  @ApiProperty()
  @Type(() => PostStatusEntity)
  @Validate(IsExist, ['PostStatusEntity', 'id'], {
    message: ERROR_MESSAGE.STATUS_IS_NOT_VALID,
  })
  status: PostStatusEntity;

  @ApiProperty()
  @Validate(IsExist, ['FileEntity', 'id'], {
    message: ERROR_MESSAGE.IMAGE_IS_NOT_VALID,
  })
  @Type(() => FileEntity)
  @IsOptional()
  featuredImageFile?: FileEntity | null;

  @ApiProperty()
  @IsOptional()
  featuredImageUrl?: string;

  @ApiProperty()
  @Type(() => CategoryEntity)
  @IsArray()
  @Validate(IsExist, ['CategoryEntity', 'id'], {
    each: true,
    message: ERROR_MESSAGE.CATEGORY_IS_NOT_VALID,
  })
  @IsOptional()
  categories?: CategoryEntity[] | null;

  @ApiProperty()
  @Type(() => TopicEntity)
  @IsArray()
  @Validate(IsExist, ['TopicEntity', 'id'], {
    each: true,
    message: ERROR_MESSAGE.TOPIC_IS_NOT_VALID,
  })
  @IsOptional()
  topics?: TopicEntity[] | null;

  @ApiProperty({ required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateMetadataDto)
  metadata?: CreateMetadataDto;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => ContributorEntity)
  @Validate(IsExist, ['ContributorEntity', 'id'], {
    message: ERROR_MESSAGE.CONTRIBUTOR_IS_NOT_VALID,
  })
  writtenBy?: ContributorEntity | null;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => ContributorEntity)
  @Validate(IsExist, ['ContributorEntity', 'id'], {
    message: ERROR_MESSAGE.CONTRIBUTOR_IS_NOT_VALID,
  })
  reviewedBy?: ContributorEntity | null;

  @ApiProperty({ required: false, example: '2026-12-25' })
  @IsOptional()
  @Matches(DATE_ONLY)
  @IsDateString({ strict: true })
  reviewedAt?: string | null;

  @ApiProperty({ required: false, example: '2026-12-25' })
  @IsOptional()
  @Matches(DATE_ONLY)
  @IsDateString({ strict: true })
  contentUpdatedAt?: string | null;
}
