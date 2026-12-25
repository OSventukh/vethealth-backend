import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostEntity } from '@/modules/posts/entities/post.entity';
import { ERROR_MESSAGE } from '@/utils/constants/errors';
import { ContributorEntity } from './entities/contributor.entity';
import { CreateContributorDto } from './dto/create-contributor.dto';
import { UpdateContributorDto } from './dto/update-contributor.dto';

@Injectable()
export class ContributorsService {
  constructor(
    @InjectRepository(ContributorEntity)
    private contributorsRepository: Repository<ContributorEntity>,
    @InjectRepository(PostEntity)
    private postsRepository: Repository<PostEntity>,
  ) {}

  create(dto: CreateContributorDto): Promise<ContributorEntity> {
    return this.contributorsRepository.save(
      this.contributorsRepository.create(dto),
    );
  }

  findAll(): Promise<ContributorEntity[]> {
    return this.contributorsRepository.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string): Promise<ContributorEntity> {
    const contributor = await this.contributorsRepository.findOneBy({ id });
    if (!contributor) {
      throw new NotFoundException();
    }
    return contributor;
  }

  async update(
    id: string,
    dto: UpdateContributorDto,
  ): Promise<ContributorEntity> {
    const contributor = await this.findOne(id);
    return this.contributorsRepository.save(
      this.contributorsRepository.merge(contributor, dto),
    );
  }

  async delete(id: string): Promise<void> {
    await this.findOne(id);
    const isCredited = await this.postsRepository.exists({
      where: [{ writtenBy: { id } }, { reviewedBy: { id } }],
      withDeleted: true,
    });
    if (isCredited) {
      throw new ConflictException(ERROR_MESSAGE.CONTRIBUTOR_IN_USE);
    }
    await this.contributorsRepository.delete(id);
  }
}
