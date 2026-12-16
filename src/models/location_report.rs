use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Location, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ReportType {
    Inactive,
    WrongAddress,
    WrongInfo,
    Relocated,
    WrongPhoto,
    Other,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ReportStatus {
    Pending,
    InReview,
    Resolved,
    Rejected,
}

#[model]
pub struct LocationReport {
    pub id: i64,
    pub tracking_code: String,
    pub location_id: i64,
    pub reporter_user_id: Option<i64>,
    pub reporter_name: Option<String>,
    pub reporter_contact: Option<String>,
    pub report_type: ReportType,
    pub description: String,
    pub evidence_photo_path: Option<String>,
    #[default]
    pub status: ReportStatus,
    pub admin_notes: Option<String>,
    pub handled_by: Option<i64>,
    pub handled_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub location: BelongsTo<Location>,
    #[belongs_to(foreign_key = "reporter_user_id")]
    pub reporter: BelongsTo<Option<User>>,
    #[belongs_to(foreign_key = "handled_by")]
    pub handler: BelongsTo<Option<User>>,
}

pub struct LocationReportPolicy;

#[policy]
impl LocationReportPolicy {
    pub fn view(user: &User, report: &LocationReport) -> bool {
        user.is_admin() || report.reporter_user_id == Some(user.id)
    }

    pub fn process(user: &User, _report: &LocationReport) -> bool {
        user.is_admin()
    }
}

#[factory(LocationReport)]
pub struct LocationReportFactory;

impl LocationReportFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<LocationReport> {
        let code = format!("RPT-{}", fake.unique().alphanumeric(8).to_uppercase());

        create!(LocationReport {
            tracking_code: code,
            location: Location::factory(),
            reporter_name: fake.name(),
            report_type: ReportType::WrongInfo,
            description: "Jam operasional di lapangan berbeda dengan yang tertulis.",
            status: ReportStatus::Pending,
        })
    }
}
