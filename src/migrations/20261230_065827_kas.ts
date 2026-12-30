import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "permintaan_order_kas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tanggal" timestamp(3) with time zone NOT NULL,
  	"jumlah" numeric NOT NULL
  );
  
  ALTER TABLE "permintaan_order" ADD COLUMN "dibayar_pada" timestamp(3) with time zone;
  ALTER TABLE "permintaan_order_kas" ADD CONSTRAINT "permintaan_order_kas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."permintaan_order"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "permintaan_order_kas_order_idx" ON "permintaan_order_kas" USING btree ("_order");
  CREATE INDEX "permintaan_order_kas_parent_id_idx" ON "permintaan_order_kas" USING btree ("_parent_id");
  CREATE INDEX "permintaan_order_kas_tanggal_idx" ON "permintaan_order_kas" USING btree ("tanggal");
  CREATE INDEX "permintaan_order_dibayar_pada_idx" ON "permintaan_order" USING btree ("dibayar_pada");`)

  // Pesanan lama belum mencatat tanggal bayar, jadi memakai tanggal pesanan masuk.
  await db.execute(sql`UPDATE "permintaan_order" SET "dibayar_pada" = "created_at" WHERE "status" IN ('dibayar', 'dikirim', 'selesai')`)
  await db.execute(sql`INSERT INTO "permintaan_order_kas" ("_order", "_parent_id", "id", "tanggal", "jumlah")
    SELECT 1, "id", substr(md5(random()::text || "id"::text), 1, 24), "created_at", "jumlah_dibayar" FROM "permintaan_order" WHERE "jumlah_dibayar" > 0`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "permintaan_order_kas" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "permintaan_order_kas" CASCADE;
  DROP INDEX "permintaan_order_dibayar_pada_idx";
  ALTER TABLE "permintaan_order" DROP COLUMN "dibayar_pada";`)
}
