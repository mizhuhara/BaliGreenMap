use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    AdminPolicy, Category, Location, LocationReport, LocationSubmission, ReportStatus,
    SubmissionStatus, User,
};

#[derive(Serialize)]
pub struct DashboardStats {
    pub total_locations: u64,
    pub total_categories: u64,
    pub pending_submissions: u64,
    pub pending_reports: u64,
}

pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::view_dashboard, ()).await?;

    let total_locations = Location::query()
        .filter(Location::deleted_at.is_null())
        .count()
        .await?;
    let total_categories = Category::query().count().await?;
    let pending_submissions = LocationSubmission::query()
        .filter(LocationSubmission::status.eq(SubmissionStatus::Pending))
        .count()
        .await?;
    let pending_reports = LocationReport::query()
        .filter(LocationReport::status.eq(ReportStatus::Pending))
        .count()
        .await?;

    let stats = DashboardStats {
        total_locations,
        total_categories,
        pending_submissions,
        pending_reports,
    };

    Ok(inertia::render("Admin/Dashboard", props! { stats }))
}
