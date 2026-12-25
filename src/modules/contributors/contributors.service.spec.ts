import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { createMock } from '@golevelup/ts-jest';
import { Repository } from 'typeorm';
import { PostEntity } from '@/modules/posts/entities/post.entity';
import { ContributorsService } from './contributors.service';
import { ContributorEntity } from './entities/contributor.entity';

describe('ContributorsService', () => {
  let service: ContributorsService;
  const contributors = createMock<Repository<ContributorEntity>>();
  const posts = createMock<Repository<PostEntity>>();
  const vet = { id: 'c1', name: 'Олена Коваль' } as ContributorEntity;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        ContributorsService,
        {
          provide: getRepositoryToken(ContributorEntity),
          useValue: contributors,
        },
        { provide: getRepositoryToken(PostEntity), useValue: posts },
      ],
    }).compile();
    service = module.get(ContributorsService);
  });

  it('refuses to delete a contributor credited in a post, deleted posts included', async () => {
    contributors.findOneBy.mockResolvedValue(vet);
    posts.exists.mockResolvedValue(true);

    await expect(service.delete('c1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(posts.exists).toHaveBeenCalledWith(
      expect.objectContaining({ withDeleted: true }),
    );
    expect(contributors.delete).not.toHaveBeenCalled();
  });

  it('deletes an unused contributor', async () => {
    contributors.findOneBy.mockResolvedValue(vet);
    posts.exists.mockResolvedValue(false);

    await service.delete('c1');
    expect(contributors.delete).toHaveBeenCalledWith('c1');
  });

  it('404s when updating an unknown contributor', async () => {
    contributors.findOneBy.mockResolvedValue(null);

    await expect(service.update('nope', { name: 'X' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(contributors.save).not.toHaveBeenCalled();
  });
});
