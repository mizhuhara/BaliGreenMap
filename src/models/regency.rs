use std::str::FromStr;

use laravel::auth::policy;
use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Location, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum AreaType {
    Kabupaten,
    Kota,
}

#[model(route_key = "slug")]
pub struct Regency {
    pub id: i64,
    pub code: String,
    pub name: String,
    pub area_type: AreaType,
    pub slug: String,
    pub center_lat: Decimal,
    pub center_lng: Decimal,
    #[default]
    pub default_zoom: i16,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub locations: HasMany<Location>,
}

pub struct RegencyPolicy;

#[policy]
impl RegencyPolicy {
    pub fn manage(user: &User) -> bool {
        user.is_admin()
    }
}

#[factory(Regency)]
pub struct RegencyFactory;

impl RegencyFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Regency> {
        let suffix = fake.unique().number(100..=9999);
        let name = format!("Wilayah Uji {suffix}");
        let slug = format!("wilayah-uji-{suffix}");
        let code = format!("51.{suffix}");

        create!(Regency {
            code,
            name,
            area_type: AreaType::Kabupaten,
            slug,
            center_lat: Decimal::from_str("-8.6704580").expect("valid Bali latitude"),
            center_lng: Decimal::from_str("115.2126290").expect("valid Bali longitude"),
            default_zoom: 11,
        })
    }
}
