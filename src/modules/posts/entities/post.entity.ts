import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  AfterInsert,
  AfterLoad,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { Expose, Transform } from 'class-transformer';
import { UserEntity } from '@/modules/users/entities/user.entity';
import { TopicEntity } from '@/modules/topics/entities/topic.entity';
import { CategoryEntity } from '@/modules/categories/entities/category.entity';
import { PostStatusEntity } from '@/statuses/entities/post-status.entity';
import { FileEntity } from '@/modules/files/entities/file.entity';
import { stringToSlugTransform } from '@/utils/transformers/slug-transform';
import { RoleEnum } from '@/roles/roles.enum';
import { ContributorEntity } from '@/modules/contributors/entities/contributor.entity';
import { MetadataEntity } from '@/modules/metadata/entities/metadata.entity';

@Entity({ name: 'posts' })
export class PostEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ unique: true })
  slug: string;

  // @Exclude({ toPlainOnly: true })
  @ManyToOne(() => FileEntity, { eager: true })
  featuredImageFile?: FileEntity;

  // @Exclude({ toPlainOnly: true })
  @Column({ nullable: true })
  featuredImageUrl?: string;

  featuredImage?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Expose({ groups: [RoleEnum.SuperAdmin, RoleEnum.Admin] })
  @DeleteDateColumn()
  deletedAt: Date;

  @ManyToOne(() => PostStatusEntity, { eager: true })
  @Transform(({ obj }: { obj: PostEntity }) => obj?.status?.name)
  status: PostStatusEntity;

  // Явний NO ACTION: такий FK уже в БД (дефолт TypeORM 0.3 для інверсної
  // сторони). TypeORM 1.x за замовчуванням ставить CASCADE — без цього
  // migration:generate хотів би перестворити FK junction-таблиці.
  @ManyToMany(() => CategoryEntity, (category) => category.posts, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION',
  })
  categories: CategoryEntity[];

  @ManyToMany(() => TopicEntity, (topic) => topic.posts, {
    onDelete: 'NO ACTION',
    onUpdate: 'NO ACTION',
  })
  topics: TopicEntity[];

  @ManyToOne(() => UserEntity, (user) => user.posts)
  @Transform(({ obj }: { obj: PostEntity }) => obj?.author?.firstname)
  @JoinColumn({ name: 'userId' })
  author: UserEntity;

  // Public byline; `author` is the account that owns the post.
  @ManyToOne(() => ContributorEntity, { eager: true, nullable: true })
  writtenBy?: ContributorEntity | null;

  @ManyToOne(() => ContributorEntity, { eager: true, nullable: true })
  reviewedBy?: ContributorEntity | null;

  @Column({ type: 'date', nullable: true })
  reviewedAt?: string | null;

  // Set by editors: `updatedAt` also moves on SEO, status and bulk edits.
  @Column({ type: 'date', nullable: true })
  contentUpdatedAt?: string | null;

  @ManyToOne(() => MetadataEntity, {
    cascade: true,
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'metadataId' })
  metadata: MetadataEntity;

  @AfterInsert()
  @AfterLoad()
  getFeaturedImage() {
    this.featuredImage = this.featuredImageFile?.path || this.featuredImageUrl;
  }

  @BeforeInsert()
  @BeforeUpdate()
  createSlug() {
    if (this.slug || this.title) {
      this.slug = stringToSlugTransform(this.slug || this.title);
    }
  }
}
