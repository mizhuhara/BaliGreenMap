use std::str::FromStr;

use laravel::db::seeder;
use laravel::model::row;
use laravel::numeric::Decimal;

use crate::models::{AreaType, Regency};

fn dec(value: &str) -> Decimal {
    Decimal::from_str(value).expect("valid decimal coordinate")
}

#[seeder]
pub async fn regencies() -> laravel::Result<()> {
    let items = row!([
        Regency {
            code: "51.01",
            name: "Kabupaten Jembrana",
            area_type: AreaType::Kabupaten,
            slug: "kabupaten-jembrana",
            center_lat: dec("-8.3591700"),
            center_lng: dec("114.6227800"),
            default_zoom: 11,
        },
        Regency {
            code: "51.02",
            name: "Kabupaten Tabanan",
            area_type: AreaType::Kabupaten,
            slug: "kabupaten-tabanan",
            center_lat: dec("-8.4586100"),
            center_lng: dec("115.0669400"),
            default_zoom: 11,
        },
        Regency {
            code: "51.03",
            name: "Kabupaten Badung",
            area_type: AreaType::Kabupaten,
            slug: "kabupaten-badung",
            center_lat: dec("-8.5819400"),
            center_lng: dec("115.1772200"),
            default_zoom: 11,
        },
        Regency {
            code: "51.04",
            name: "Kabupaten Gianyar",
            area_type: AreaType::Kabupaten,
            slug: "kabupaten-gianyar",
            center_lat: dec("-8.5369400"),
            center_lng: dec("115.3252800"),
            default_zoom: 11,
        },
        Regency {
            code: "51.05",
            name: "Kabupaten Klungkung",
            area_type: AreaType::Kabupaten,
            slug: "kabupaten-klungkung",
            center_lat: dec("-8.6263900"),
            center_lng: dec("115.4686100"),
            default_zoom: 11,
        },
        Regency {
            code: "51.06",
            name: "Kabupaten Bangli",
            area_type: AreaType::Kabupaten,
            slug: "kabupaten-bangli",
            center_lat: dec("-8.3447200"),
            center_lng: dec("115.3547200"),
            default_zoom: 11,
        },
        Regency {
            code: "51.07",
            name: "Kabupaten Karangasem",
            area_type: AreaType::Kabupaten,
            slug: "kabupaten-karangasem",
            center_lat: dec("-8.3888900"),
            center_lng: dec("115.5680600"),
            default_zoom: 11,
        },
        Regency {
            code: "51.08",
            name: "Kabupaten Buleleng",
            area_type: AreaType::Kabupaten,
            slug: "kabupaten-buleleng",
            center_lat: dec("-8.1636100"),
            center_lng: dec("115.0911100"),
            default_zoom: 10,
        },
        Regency {
            code: "51.71",
            name: "Kota Denpasar",
            area_type: AreaType::Kota,
            slug: "kota-denpasar",
            center_lat: dec("-8.6704580"),
            center_lng: dec("115.2126290"),
            default_zoom: 12,
        },
    ]);

    Regency::upsert(
        items,
        [Regency::code],
        (
            Regency::name,
            Regency::area_type,
            Regency::slug,
            Regency::center_lat,
            Regency::center_lng,
            Regency::default_zoom,
        ),
    )
    .await?;

    Ok(())
}
