import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "categorias" ADD COLUMN "foto_portada_id" integer;
  ALTER TABLE "categorias" ADD COLUMN "frase_banner" varchar;
  ALTER TABLE "ajustes" ADD COLUMN "mensajes_marquesina" varchar DEFAULT 'Envíos a todo el país
  Pide por WhatsApp
  Nueva colección
  Ofertas por tiempo limitado';
  ALTER TABLE "ajustes" ADD COLUMN "logo_festivo" boolean DEFAULT true;
  ALTER TABLE "ajustes" ADD COLUMN "logo_festivo_prueba" varchar;
  ALTER TABLE "categorias" ADD CONSTRAINT "categorias_foto_portada_id_media_id_fk" FOREIGN KEY ("foto_portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "categorias_foto_portada_idx" ON "categorias" USING btree ("foto_portada_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "categorias" DROP CONSTRAINT "categorias_foto_portada_id_media_id_fk";
  
  DROP INDEX "categorias_foto_portada_idx";
  ALTER TABLE "categorias" DROP COLUMN "foto_portada_id";
  ALTER TABLE "categorias" DROP COLUMN "frase_banner";
  ALTER TABLE "ajustes" DROP COLUMN "mensajes_marquesina";
  ALTER TABLE "ajustes" DROP COLUMN "logo_festivo";
  ALTER TABLE "ajustes" DROP COLUMN "logo_festivo_prueba";`)
}
