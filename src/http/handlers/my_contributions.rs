use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    LocationReport, LocationSubmission, ReportStatus, ReportType, SubmissionStatus, User,
};

#[derive(Serialize)]
pub struct MySubmissionItem {
    pub id: i64,
    pub tracking_code: String,
    pub name: String,
    pub category_name: String,
    pub regency_name: String,
    pub status: SubmissionStatus,
    pub admin_notes: Option<String>,
    pub approved_location_slug: Option<String>,
    pub created_at: String,
}

#[derive(Serialize)]
pub struct MyReportItem {
    pub id: i64,
    pub tracking_code: String,
    pub location_name: String,
    pub location_slug: Option<String>,
    pub report_type: ReportType,
    pub status: ReportStatus,
    pub admin_notes: Option<String>,
    pub created_at: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let submissions: Vec<MySubmissionItem> = LocationSubmission::query()
        .filter(LocationSubmission::submitter_user_id.eq(user.id))
        .with((
            LocationSubmission::category,
            LocationSubmission::regency,
            LocationSubmission::approved_location,
        ))
        .order_by(LocationSubmission::created_at.desc())
        .order_by(LocationSubmission::id.desc())
        .get()
        .await?
        .into_iter()
        .map(|s| MySubmissionItem {
            id: s.id,
            tracking_code: s.tracking_code,
            name: s.name,
            category_name: s
                .category
                .as_loaded()
                .map(|c| c.name.clone())
                .unwrap_or_default(),
            regency_name: s
                .regency
                .as_loaded()
                .map(|r| r.name.clone())
                .unwrap_or_default(),
            status: s.status,
            admin_notes: s.admin_notes,
            approved_location_slug: s
                .approved_location
                .as_loaded()
                .and_then(|o| o.as_ref().map(|l| l.slug.clone())),
            created_at: s.created_at.to_string(),
        })
        .collect();

    let reports: Vec<MyReportItem> = LocationReport::query()
        .filter(LocationReport::reporter_user_id.eq(user.id))
        .with(LocationReport::location)
        .order_by(LocationReport::created_at.desc())
        .order_by(LocationReport::id.desc())
        .get()
        .await?
        .into_iter()
        .map(|r| MyReportItem {
            id: r.id,
            tracking_code: r.tracking_code,
            location_name: r
                .location
                .as_loaded()
                .map(|l| l.name.clone())
                .unwrap_or_default(),
            location_slug: r.location.as_loaded().map(|l| l.slug.clone()),
            report_type: r.report_type,
            status: r.status,
            admin_notes: r.admin_notes,
            created_at: r.created_at.to_string(),
        })
        .collect();

    Ok(inertia::render(
        "Contribute/MyContributions",
        props! { submissions, reports },
    ))
}
