use std::str::FromStr;

use laravel::auth::policy;
use laravel::db::Json;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Category, Location, Regency, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum SubmissionStatus {
    Pending,
    Approved,
    Rejected,
}

#[model]
pub struct LocationSubmission {
    pub id: i64,
    pub tracking_code: String,
    pub submitter_user_id: Option<i64>,
    pub submitter_name: String,
    pub submitter_email: Option<String>,
    pub submitter_phone: Option<String>,
    pub category_id: i64,
    pub regency_id: i64,
    pub name: String,
    pub description: String,
    pub address: String,
    pub latitude: Decimal,
    pub longitude: Decimal,
    pub operating_hours: Option<String>,
    pub additional_notes: Option<String>,
    #[default]
    pub staged_photos: Json<Vec<String>>,
    #[default]
    pub status: SubmissionStatus,
    pub admin_notes: Option<String>,
    pub approved_location_id: Option<i64>,
    pub reviewed_by: Option<i64>,
    pub reviewed_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub category: BelongsTo<Category>,
    #[belongs_to]
    pub regency: BelongsTo<Regency>,
    #[belongs_to(foreign_key = "submitter_user_id")]
    pub submitter: BelongsTo<Option<User>>,
    #[belongs_to(foreign_key = "approved_location_id")]
    pub approved_location: BelongsTo<Option<Location>>,
    #[belongs_to(foreign_key = "reviewed_by")]
    pub reviewer: BelongsTo<Option<User>>,
}

pub struct LocationSubmissionPolicy;

#[policy]
impl LocationSubmissionPolicy {
    pub fn view(user: &User, submission: &LocationSubmission) -> bool {
        user.is_admin() || submission.submitter_user_id == Some(user.id)
    }

    pub fn review(user: &User, _submission: &LocationSubmission) -> bool {
        user.is_admin()
    }
}

#[factory(LocationSubmission)]
pub struct LocationSubmissionFactory;

impl LocationSubmissionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<LocationSubmission> {
        let code = format!("BGM-{}", fake.unique().alphanumeric(8).to_uppercase());

        create!(LocationSubmission {
            tracking_code: code,
            submitter_name: fake.name(),
            submitter_email: fake.email(),
            category: Category::factory(),
            regency: Regency::factory(),
            name: format!("Usulan Bank Sampah {}", fake.word()),
            description: "Usulan titik pengelolaan sampah komunitas warga.",
            address: "Jl. Hayam Wuruk No. 10, Denpasar, Bali",
            latitude: Decimal::from_str("-8.6652000").expect("valid Bali latitude"),
            longitude: Decimal::from_str("115.2385000").expect("valid Bali longitude"),
            status: SubmissionStatus::Pending,
        })
    }
}
