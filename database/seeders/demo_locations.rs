use std::str::FromStr;

use laravel::db::seeder;
use laravel::model::create;
use laravel::numeric::Decimal;

use crate::models::{Category, Location, LocationStatus, Regency, User};

fn dec(value: &str) -> Decimal {
    Decimal::from_str(value).expect("valid decimal coordinate")
}

#[seeder]
pub async fn demo_locations() -> laravel::Result<()> {
    super::regencies().await?;
    super::categories().await?;
    super::users().await?;

    let admin = User::query()
        .filter(User::email.eq("admin@baligreenmap.id"))
        .first_or_fail()
        .await?;

    let taman_publik = Category::query()
        .filter(Category::slug.eq("taman-publik"))
        .first_or_fail()
        .await?;
    let rth = Category::query()
        .filter(Category::slug.eq("ruang-terbuka-hijau"))
        .first_or_fail()
        .await?;
    let bank_sampah = Category::query()
        .filter(Category::slug.eq("bank-sampah"))
        .first_or_fail()
        .await?;

    let denpasar = Regency::query()
        .filter(Regency::slug.eq("kota-denpasar"))
        .first_or_fail()
        .await?;
    let gianyar = Regency::query()
        .filter(Regency::slug.eq("kabupaten-gianyar"))
        .first_or_fail()
        .await?;
    let badung = Regency::query()
        .filter(Regency::slug.eq("kabupaten-badung"))
        .first_or_fail()
        .await?;

    Location::first_or_create(
        Location::slug.eq("demo-taman-kota-lumintang-denpasar"),
        create!(Location {
            category_id: taman_publik.id,
            regency_id: denpasar.id,
            name: "[DATA DEMO] Taman Kota Lumintang",
            description: "Data demonstrasi: Taman publik kota di kawasan Lumintang Denpasar sebagai ruang terbuka rekreasi dan paru-paru kota.",
            address: "Jl. Mulawarman, Dauh Puri Kaja, Kec. Denpasar Utara, Kota Denpasar, Bali",
            latitude: dec("-8.6368900"),
            longitude: dec("115.2133500"),
            operating_hours: "06:00 - 21:00 WITA",
            status: LocationStatus::Active,
            is_demo: true,
            created_by: admin.id,
            updated_by: admin.id,
            last_verified_at: laravel::now(),
            ..
        }),
    )
    .await?;

    Location::first_or_create(
        Location::slug.eq("demo-rth-lapangan-puputan-margaranarenon"),
        create!(Location {
            category_id: rth.id,
            regency_id: denpasar.id,
            name: "[DATA DEMO] RTH Lapangan Niti Mandala Renon",
            description: "Data demonstrasi: Kawasan ruang terbuka hijau utama di pusat pemerintahan Provinsi Bali dengan pepohonan peneduh dan jalur pejalan kaki.",
            address: "Jl. Raya Puputan, Panjer, Kec. Denpasar Selatan, Kota Denpasar, Bali",
            latitude: dec("-8.6719400"),
            longitude: dec("115.2338900"),
            operating_hours: "05:30 - 20:00 WITA",
            status: LocationStatus::Active,
            is_demo: true,
            created_by: admin.id,
            updated_by: admin.id,
            last_verified_at: laravel::now(),
            ..
        }),
    )
    .await?;

    Location::first_or_create(
        Location::slug.eq("demo-unit-bank-sampah-komunitas-gianyar"),
        create!(Location {
            category_id: bank_sampah.id,
            regency_id: gianyar.id,
            name: "[DATA DEMO] Contoh Bank Sampah Komunitas Gianyar",
            description: "Data demonstrasi: Contoh titik penabungan sampah anorganik terpilah tingkat komunitas untuk pengujian peta Bali Green Map.",
            address: "Kawasan Kota Gianyar, Kabupaten Gianyar, Bali",
            latitude: dec("-8.5416700"),
            longitude: dec("115.3247200"),
            operating_hours: "Sabtu & Minggu, 08:00 - 12:00 WITA",
            status: LocationStatus::Active,
            is_demo: true,
            created_by: admin.id,
            updated_by: admin.id,
            last_verified_at: laravel::now(),
            ..
        }),
    )
    .await?;

    Location::first_or_create(
        Location::slug.eq("demo-taman-hijau-mangupura-badung"),
        create!(Location {
            category_id: taman_publik.id,
            regency_id: badung.id,
            name: "[DATA DEMO] Taman Hijau Kawasan Mangupura",
            description: "Data demonstrasi: Contoh ruang hijau publik kawasan Pusat Pemerintahan Kabupaten Badung.",
            address: "Semate, Mengwi, Kabupaten Badung, Bali",
            latitude: dec("-8.5988900"),
            longitude: dec("115.1786100"),
            operating_hours: "06:00 - 18:00 WITA",
            status: LocationStatus::Active,
            is_demo: true,
            created_by: admin.id,
            updated_by: admin.id,
            last_verified_at: laravel::now(),
            ..
        }),
    )
    .await?;

    Ok(())
}
