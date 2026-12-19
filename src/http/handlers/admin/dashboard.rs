use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    AdminPolicy, Category, Location, LocationReport, LocationSubmission, Regency, ReportStatus,
    ReportType, SubmissionStatus, User,
};

#[derive(Serialize)]
pub struct DashboardStats {
    pub total_locations: u64,
    pub total_categories: u64,
    pub total_regencies: u64,
    pub pending_submissions: u64,
    pub total_reports: u64,
    pub pending_reports: u64,
}

#[derive(Serialize)]
pub struct StatCountItem {
    pub name: String,
    pub color: Option<String>,
    pub count: u64,
}

#[derive(Serialize)]
pub struct RecentLocationRow {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub category_name: String,
    pub regency_name: String,
    pub status: String,
    pub is_demo: bool,
    pub updated_at: String,
}

#[derive(Serialize)]
pub struct RecentSubmissionRow {
    pub id: i64,
    pub tracking_code: String,
    pub name: String,
    pub submitter_name: String,
    pub category_name: String,
    pub status: SubmissionStatus,
    pub created_at: String,
}

#[derive(Serialize)]
pub struct RecentReportRow {
    pub id: i64,
    pub tracking_code: String,
    pub location_name: String,
    pub report_type: ReportType,
    pub status: ReportStatus,
    pub created_at: String,
}

pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::view_dashboard, ()).await?;

    let total_locations = Location::query()
        .filter(Location::deleted_at.is_null())
        .count()
        .await?;
    let categories = Category::query()
        .order_by(Category::sort_order.asc())
        .order_by(Category::name.asc())
        .get()
        .await?;
    let regencies = Regency::query().order_by(Regency::name.asc()).get().await?;
    let pending_submissions = LocationSubmission::query()
        .filter(LocationSubmission::status.eq(SubmissionStatus::Pending))
        .count()
        .await?;
    let total_reports = LocationReport::query().count().await?;
    let pending_reports = LocationReport::query()
        .filter(LocationReport::status.eq(ReportStatus::Pending))
        .count()
        .await?;

    let mut by_category = Vec::with_capacity(categories.len());
    for cat in &categories {
        let count = Location::query()
            .filter(Location::deleted_at.is_null() & Location::category_id.eq(cat.id))
            .count()
            .await?;
        by_category.push(StatCountItem {
            name: cat.name.clone(),
            color: Some(cat.marker_color.clone()),
            count,
        });
    }

    let mut by_regency = Vec::with_capacity(regencies.len());
    for reg in &regencies {
        let count = Location::query()
            .filter(Location::deleted_at.is_null() & Location::regency_id.eq(reg.id))
            .count()
            .await?;
        by_regency.push(StatCountItem {
            name: reg.name.clone(),
            color: None,
            count,
        });
    }

    let recent_locations: Vec<RecentLocationRow> = Location::query()
        .filter(Location::deleted_at.is_null())
        .with((Location::category, Location::regency))
        .order_by(Location::updated_at.desc())
        .order_by(Location::id.desc())
        .limit(5)
        .get()
        .await?
        .into_iter()
        .map(|l| RecentLocationRow {
            id: l.id,
            name: l.name,
            slug: l.slug,
            category_name: l
                .category
                .as_loaded()
                .map(|c| c.name.clone())
                .unwrap_or_default(),
            regency_name: l
                .regency
                .as_loaded()
                .map(|r| r.name.clone())
                .unwrap_or_default(),
            status: format!("{:?}", l.status).to_lowercase(),
            is_demo: l.is_demo,
            updated_at: l.updated_at.to_string(),
        })
        .collect();

    let recent_submissions: Vec<RecentSubmissionRow> = LocationSubmission::query()
        .with(LocationSubmission::category)
        .order_by(LocationSubmission::created_at.desc())
        .order_by(LocationSubmission::id.desc())
        .limit(5)
        .get()
        .await?
        .into_iter()
        .map(|s| RecentSubmissionRow {
            id: s.id,
            tracking_code: s.tracking_code,
            name: s.name,
            submitter_name: s.submitter_name,
            category_name: s
                .category
                .as_loaded()
                .map(|c| c.name.clone())
                .unwrap_or_default(),
            status: s.status,
            created_at: s.created_at.to_string(),
        })
        .collect();

    let recent_reports: Vec<RecentReportRow> = LocationReport::query()
        .with(LocationReport::location)
        .order_by(LocationReport::created_at.desc())
        .order_by(LocationReport::id.desc())
        .limit(5)
        .get()
        .await?
        .into_iter()
        .map(|r| RecentReportRow {
            id: r.id,
            tracking_code: r.tracking_code,
            location_name: r
                .location
                .as_loaded()
                .map(|l| l.name.clone())
                .unwrap_or_default(),
            report_type: r.report_type,
            status: r.status,
            created_at: r.created_at.to_string(),
        })
        .collect();

    let stats = DashboardStats {
        total_locations,
        total_categories: categories.len() as u64,
        total_regencies: regencies.len() as u64,
        pending_submissions,
        total_reports,
        pending_reports,
    };

    Ok(inertia::render(
        "Admin/Dashboard",
        props! {
            stats,
            byCategory => by_category,
            byRegency => by_regency,
            recentLocations => recent_locations,
            recentSubmissions => recent_submissions,
            recentReports => recent_reports,
        },
    ))
}
