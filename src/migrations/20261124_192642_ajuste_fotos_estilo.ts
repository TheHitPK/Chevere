import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ajustes" ADD COLUMN "foto_casual_id" integer;
  ALTER TABLE "ajustes" ADD COLUMN "foto_formal_id" integer;
  ALTER TABLE "ajustes" ADD COLUMN "foto_fiesta_id" integer;
  ALTER TABLE "ajustes" ADD COLUMN "foto_deportivo_id" integer;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_foto_casual_id_media_id_fk" FOREIGN KEY ("foto_casual_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_foto_formal_id_media_id_fk" FOREIGN KEY ("foto_formal_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_foto_fiesta_id_media_id_fk" FOREIGN KEY ("foto_fiesta_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_foto_deportivo_id_media_id_fk" FOREIGN KEY ("foto_deportivo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "ajustes_foto_casual_idx" ON "ajustes" USING btree ("foto_casual_id");
  CREATE INDEX "ajustes_foto_formal_idx" ON "ajustes" USING btree ("foto_formal_id");
  CREATE INDEX "ajustes_foto_fiesta_idx" ON "ajustes" USING btree ("foto_fiesta_id");
  CREATE INDEX "ajustes_foto_deportivo_idx" ON "ajustes" USING btree ("foto_deportivo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ajustes" DROP CONSTRAINT "ajustes_foto_casual_id_media_id_fk";
  
  ALTER TABLE "ajustes" DROP CONSTRAINT "ajustes_foto_formal_id_media_id_fk";
  
  ALTER TABLE "ajustes" DROP CONSTRAINT "ajustes_foto_fiesta_id_media_id_fk";
  
  ALTER TABLE "ajustes" DROP CONSTRAINT "ajustes_foto_deportivo_id_media_id_fk";
  
  DROP INDEX "ajustes_foto_casual_idx";
  DROP INDEX "ajustes_foto_formal_idx";
  DROP INDEX "ajustes_foto_fiesta_idx";
  DROP INDEX "ajustes_foto_deportivo_idx";
  ALTER TABLE "ajustes" DROP COLUMN "foto_casual_id";
  ALTER TABLE "ajustes" DROP COLUMN "foto_formal_id";
  ALTER TABLE "ajustes" DROP COLUMN "foto_fiesta_id";
  ALTER TABLE "ajustes" DROP COLUMN "foto_deportivo_id";`)
}
