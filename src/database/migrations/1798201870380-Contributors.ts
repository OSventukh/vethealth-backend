import { MigrationInterface, QueryRunner } from "typeorm";

export class Contributors1798201870380 implements MigrationInterface {
    name = 'Contributors1798201870380'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`contributors\` (\`id\` varchar(36) NOT NULL, \`name\` varchar(120) NOT NULL, \`position\` varchar(160) NULL, \`bio\` varchar(1000) NULL, \`profileUrl\` varchar(255) NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`posts\` ADD \`reviewedAt\` date NULL`);
        await queryRunner.query(`ALTER TABLE \`posts\` ADD \`contentUpdatedAt\` date NULL`);
        await queryRunner.query(`ALTER TABLE \`posts\` ADD \`writtenById\` varchar(36) NULL`);
        await queryRunner.query(`ALTER TABLE \`posts\` ADD \`reviewedById\` varchar(36) NULL`);
        await queryRunner.query(`ALTER TABLE \`posts\` ADD CONSTRAINT \`FK_a9053cd77b00124d446e9226ec6\` FOREIGN KEY (\`writtenById\`) REFERENCES \`contributors\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`posts\` ADD CONSTRAINT \`FK_7a9b7ac3e0b29864ab914d68ee6\` FOREIGN KEY (\`reviewedById\`) REFERENCES \`contributors\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`posts\` DROP FOREIGN KEY \`FK_7a9b7ac3e0b29864ab914d68ee6\``);
        await queryRunner.query(`ALTER TABLE \`posts\` DROP FOREIGN KEY \`FK_a9053cd77b00124d446e9226ec6\``);
        await queryRunner.query(`ALTER TABLE \`posts\` DROP COLUMN \`reviewedById\``);
        await queryRunner.query(`ALTER TABLE \`posts\` DROP COLUMN \`writtenById\``);
        await queryRunner.query(`ALTER TABLE \`posts\` DROP COLUMN \`contentUpdatedAt\``);
        await queryRunner.query(`ALTER TABLE \`posts\` DROP COLUMN \`reviewedAt\``);
        await queryRunner.query(`DROP TABLE \`contributors\``);
    }

}
