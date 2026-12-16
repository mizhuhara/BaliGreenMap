use laravel::db::seeder;
use laravel::model::row;

use crate::models::Category;

#[seeder]
pub async fn categories() -> laravel::Result<()> {
    let items = row!([
        Category {
            name: "Bank Sampah",
            slug: "bank-sampah",
            description: "Unit pengumpulan dan penabungan sampah terpilah bernilai ekonomi bagi warga.",
            icon_name: "recycle",
            marker_color: "#1B4332",
            sort_order: 1,
            is_active: true,
        },
        Category {
            name: "Tempat Pengumpulan Sampah",
            slug: "tempat-pengumpulan-sampah",
            description: "Titik pengumpulan sampah sementara terpilah (TPS / TPS3R) di tingkat desa atau kelurahan.",
            icon_name: "collection",
            marker_color: "#7F5539",
            sort_order: 2,
            is_active: true,
        },
        Category {
            name: "Tempat Daur Ulang",
            slug: "tempat-daur-ulang",
            description: "Fasilitas pengolahan material plastik, kertas, kaca, logam, dan organik menjadi produk daur ulang.",
            icon_name: "refresh",
            marker_color: "#2D6A4F",
            sort_order: 3,
            is_active: true,
        },
        Category {
            name: "Ruang Terbuka Hijau",
            slug: "ruang-terbuka-hijau",
            description: "Kawasan hijau ekologis, hutan kota, dan jalur hijau penyerap emisi karbon.",
            icon_name: "trees",
            marker_color: "#40916C",
            sort_order: 4,
            is_active: true,
        },
        Category {
            name: "Taman Publik",
            slug: "taman-publik",
            description: "Taman kota dan lapangan terbuka hijau yang dapat diakses masyarakat umum.",
            icon_name: "park",
            marker_color: "#52B788",
            sort_order: 5,
            is_active: true,
        },
        Category {
            name: "Tempat Isi Ulang Air Minum",
            slug: "tempat-isi-ulang-air-minum",
            description: "Stasiun pengisian air minum isi ulang ramah lingkungan untuk mengurangi botol plastik sekali pakai.",
            icon_name: "droplet",
            marker_color: "#1D6F8A",
            sort_order: 6,
            is_active: true,
        },
        Category {
            name: "Fasilitas Pengelolaan Sampah",
            slug: "fasilitas-pengelolaan-sampah",
            description: "Pusat pengolahan sampah terpadu (TPST), komposting skala kawasan, dan fasilitas pemulihan material.",
            icon_name: "facility",
            marker_color: "#9C6644",
            sort_order: 7,
            is_active: true,
        },
        Category {
            name: "Fasilitas Ramah Lingkungan Lainnya",
            slug: "fasilitas-ramah-lingkungan-lainnya",
            description: "Inisiatif komunitas hijau, toko curah bebas kemasan (bulk store), dan pusat edukasi lingkungan.",
            icon_name: "leaf",
            marker_color: "#5C7AEA",
            sort_order: 8,
            is_active: true,
        },
    ]);

    Category::upsert(
        items,
        [Category::slug],
        (
            Category::name,
            Category::description,
            Category::icon_name,
            Category::marker_color,
            Category::sort_order,
            Category::is_active,
        ),
    )
    .await?;

    Ok(())
}
