use std::str::FromStr;

use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Category, LocationPhoto, LocationReport, Regency, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum LocationStatus {
    Active,
    Inactive,
    TemporarilyClosed,
}

#[model(route_key = "slug")]
pub struct Location {
    pub id: i64,
    pub category_id: i64,
    pub regency_id: i64,
    pub name: String,
    pub slug: String,
    pub description: String,
    pub address: String,
    pub latitude: Decimal,
    pub longitude: Decimal,
    pub operating_hours: Option<String>,
    pub contact_info: Option<String>,
    #[default]
    pub status: LocationStatus,
    #[default]
    pub is_demo: bool,
    pub created_by: Option<i64>,
    pub updated_by: Option<i64>,
    pub last_verified_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
    pub deleted_at: Option<Timestamp>,

    #[belongs_to]
    pub category: BelongsTo<Category>,
    #[belongs_to]
    pub regency: BelongsTo<Regency>,
    #[has_many]
    pub photos: HasMany<LocationPhoto>,
    #[has_many]
    pub reports: HasMany<LocationReport>,
    #[belongs_to(foreign_key = "created_by")]
    pub creator: BelongsTo<Option<User>>,
    #[belongs_to(foreign_key = "updated_by")]
    pub updater: BelongsTo<Option<User>>,
}

pub struct LocationPolicy;

#[policy]
impl LocationPolicy {
    pub fn view(user: Option<&User>, location: &Location) -> bool {
        if location.deleted_at.is_none() {
            return true;
        }

        user.is_some_and(User::is_admin)
    }

    pub fn create(user: &User) -> bool {
        user.is_admin()
    }

    pub fn update(user: &User, _location: &Location) -> bool {
        user.is_admin()
    }

    pub fn delete(user: &User, _location: &Location) -> bool {
        user.is_admin()
    }
}

#[factory(Location)]
pub struct LocationFactory;

impl LocationFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Location> {
        let suffix = fake.unique().number(1000..=99999);
        let name = format!("Fasilitas Hijau Bali {suffix}");
        let slug = format!("fasilitas-hijau-bali-{suffix}");

        create!(Location {
            category: Category::factory(),
            regency: Regency::factory(),
            name,
            slug,
            description: "Fasilitas publik ramah lingkungan untuk pengujian sistem.",
            address: "Jl. Raya Puputan Renon, Denpasar, Bali",
            latitude: Decimal::from_str("-8.6725010").expect("valid Bali latitude"),
            longitude: Decimal::from_str("115.2338120").expect("valid Bali longitude"),
            operating_hours: "08:00 - 16:00 WITA",
            status: LocationStatus::Active,
            is_demo: true,
        })
    }
}
