import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

async function run() {
  console.log("=== MEMERIKSA KONEKSI NEON POSTGRESQL ===")
  const envPath = path.join(process.cwd(), ".env.local")
  if (!fs.existsSync(envPath)) {
    console.error("File .env.local tidak ditemukan!")
    process.exit(1)
  }

  const envContent = fs.readFileSync(envPath, "utf-8")
  // Find non-commented DATABASE_URL line
  const lines = envContent.split(/\r?\n/)
  let dbUrl = ""
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith("#")) continue
    if (trimmed.startsWith("DATABASE_URL=")) {
      const val = trimmed.replace(/^DATABASE_URL=/, "").trim()
      dbUrl = val.replace(/^["']|["']$/g, "")
      break
    }
  }

  if (!dbUrl) {
    console.error("DATABASE_URL tidak ditemukan di .env.local!")
    process.exit(1)
  }

  const hostPart = dbUrl.split("@")[1] || "unknown host"
  console.log("Menghubungkan ke host:", hostPart)

  const sql = neon(dbUrl)

  try {
    const testRes = await sql`SELECT current_database() as db, version() as ver;`
    console.log("✓ Berhasil terhubung ke database:", testRes[0].db)
    console.log("  Versi PostgreSQL:", testRes[0].ver.split(" on ")[0])

    console.log("\n=== MEMBUAT TABEL-TABEL YANG DIBUTUHKAN ===")

    // 1. Site Settings
    console.log("1. Membuat tabel 'site_settings'...")
    await sql`
      CREATE TABLE IF NOT EXISTS site_settings (
        id VARCHAR(50) PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `
    console.log("✓ Tabel 'site_settings' siap.")

    // 2. Portfolio
    console.log("2. Membuat tabel 'portfolio'...")
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio (
        id VARCHAR(100) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        subtitle VARCHAR(255),
        category VARCHAR(100),
        src TEXT NOT NULL,
        created_at VARCHAR(100),
        display_order INT DEFAULT 0
      );
    `
    console.log("✓ Tabel 'portfolio' siap.")

    // 3. Hero Slides
    console.log("3. Membuat tabel 'hero_slides'...")
    await sql`
      CREATE TABLE IF NOT EXISTS hero_slides (
        id VARCHAR(100) PRIMARY KEY,
        label VARCHAR(255),
        location VARCHAR(255),
        src TEXT NOT NULL,
        display_order INT DEFAULT 0
      );
    `
    console.log("✓ Tabel 'hero_slides' siap.")

    // 4. Categories
    console.log("4. Membuat tabel 'categories'...")
    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        name VARCHAR(100) PRIMARY KEY,
        display_order INT DEFAULT 0
      );
    `
    console.log("✓ Tabel 'categories' siap.")

    console.log("\n=== MEMERIKSA & MEMIGRASIKAN DATA AWAL ===")
    const dataPath = path.join(process.cwd(), "data", "site-data.json")
    if (fs.existsSync(dataPath)) {
      const siteData = JSON.parse(fs.readFileSync(dataPath, "utf-8"))

      // Check portfolio count
      const pCount = await sql`SELECT count(*)::int as count FROM portfolio;`
      const currentP = pCount[0].count
      console.log(`Jumlah foto di Neon saat ini: ${currentP}`)

      if (currentP === 0 && siteData.portfolio && siteData.portfolio.length > 0) {
        console.log(`Memigrasikan ${siteData.portfolio.length} foto ke tabel portfolio...`)
        for (let i = 0; i < siteData.portfolio.length; i++) {
          const item = siteData.portfolio[i]
          await sql`
            INSERT INTO portfolio (id, title, subtitle, category, src, created_at, display_order)
            VALUES (${item.id}, ${item.title}, ${item.subtitle || ""}, ${item.category || ""}, ${item.src}, ${item.createdAt || ""}, ${i})
            ON CONFLICT (id) DO UPDATE SET
              title = EXCLUDED.title,
              subtitle = EXCLUDED.subtitle,
              category = EXCLUDED.category,
              src = EXCLUDED.src,
              created_at = EXCLUDED.created_at,
              display_order = EXCLUDED.display_order;
          `
        }
        console.log("✓ Seluruh foto portofolio berhasil dimigrasikan ke Neon!")
      }

      // Check hero slides count
      const sCount = await sql`SELECT count(*)::int as count FROM hero_slides;`
      const currentS = sCount[0].count
      console.log(`Jumlah hero slides di Neon saat ini: ${currentS}`)

      if (currentS === 0 && siteData.heroSlides && siteData.heroSlides.length > 0) {
        console.log(`Memigrasikan ${siteData.heroSlides.length} slides ke tabel hero_slides...`)
        for (let i = 0; i < siteData.heroSlides.length; i++) {
          const item = siteData.heroSlides[i]
          await sql`
            INSERT INTO hero_slides (id, label, location, src, display_order)
            VALUES (${item.id}, ${item.label || ""}, ${item.location || ""}, ${item.src}, ${i})
            ON CONFLICT (id) DO UPDATE SET
              label = EXCLUDED.label,
              location = EXCLUDED.location,
              src = EXCLUDED.src,
              display_order = EXCLUDED.display_order;
          `
        }
        console.log("✓ Seluruh hero slides berhasil dimigrasikan ke Neon!")
      }

      // Check categories
      const cCount = await sql`SELECT count(*)::int as count FROM categories;`
      const currentC = cCount[0].count
      console.log(`Jumlah categories di Neon saat ini: ${currentC}`)

      if (currentC === 0 && siteData.categories && siteData.categories.length > 0) {
        console.log(`Memigrasikan ${siteData.categories.length} kategori ke tabel categories...`)
        for (let i = 0; i < siteData.categories.length; i++) {
          const cat = siteData.categories[i]
          await sql`
            INSERT INTO categories (name, display_order)
            VALUES (${cat}, ${i})
            ON CONFLICT (name) DO NOTHING;
          `
        }
        console.log("✓ Seluruh kategori berhasil dimigrasikan ke Neon!")
      }

      // Check settings
      console.log("Memperbarui site_settings...")
      await sql`
        INSERT INTO site_settings (id, data, updated_at)
        VALUES ('main', ${JSON.stringify(siteData.settings)}, CURRENT_TIMESTAMP)
        ON CONFLICT (id) DO UPDATE SET
          data = EXCLUDED.data,
          updated_at = CURRENT_TIMESTAMP;
      `
      console.log("✓ Pengaturan website (kontak, link, profil) berhasil disimpan ke Neon!")
    }

    console.log("\n=== VERIFIKASI AKHIR ===")
    const finalP = await sql`SELECT count(*)::int as count FROM portfolio;`
    const finalS = await sql`SELECT count(*)::int as count FROM hero_slides;`
    const finalC = await sql`SELECT count(*)::int as count FROM categories;`
    const finalSettings = await sql`SELECT data FROM site_settings WHERE id = 'main';`

    console.log(`Tabel portfolio   : ${finalP[0].count} baris`)
    console.log(`Tabel hero_slides : ${finalS[0].count} baris`)
    console.log(`Tabel categories  : ${finalC[0].count} baris`)
    console.log(`Tabel settings    : ${finalSettings.length > 0 ? "Tersedia & Valid" : "Kosong"}`)

    console.log("\n>>> SEMUA TABEL DAN DATA SUDAH TERSEDIA DI NEON POSTGRESQL! <<<")
  } catch (err) {
    console.error("Gagal mengeksekusi operasi database:", err)
    process.exit(1)
  }
}

run()
