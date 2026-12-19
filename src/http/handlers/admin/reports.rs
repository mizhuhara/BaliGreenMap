use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde::Serialize;

use crate::actions::record_activity;
use crate::models::{AdminPolicy, LocationReport, ReportStatus, ReportType, User};

#[laravel::query]
pub struct ReportFilters {
    pub status: Option<String>,
}

#[laravel::input]
#[validate(authorize(AdminPolicy::moderate_contributions))]
pub struct UpdateReportStatusForm {
    #[validate(required)]
    pub status: ReportStatus,
    #[validate(max_length(1500))]
    pub admin_notes: Option<String>,
}

#[derive(Serialize)]
pub struct AdminReportRow {
    pub id: i64,
    pub tracking_code: String,
    pub location_name: String,
    pub location_slug: Option<String>,
    pub reporter_name: Option<String>,
    pub reporter_contact: Option<String>,
    pub report_type: ReportType,
    pub description: String,
    pub evidence_photo_url: Option<String>,
    pub status: ReportStatus,
    pub admin_notes: Option<String>,
    pub created_at: String,
    pub handled_at: Option<String>,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<ReportFilters>,
) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::moderate_contributions, ()).await?;

    let mut query = LocationReport::query().with(LocationReport::location);

    if let Some(ref st) = filters.status {
        match st.as_str() {
            "pending" => query = query.filter(LocationReport::status.eq(ReportStatus::Pending)),
            "in_review" => query = query.filter(LocationReport::status.eq(ReportStatus::InReview)),
            "resolved" => query = query.filter(LocationReport::status.eq(ReportStatus::Resolved)),
            "rejected" => query = query.filter(LocationReport::status.eq(ReportStatus::Rejected)),
            _ => {}
        }
    }

    let reports = query
        .order_by(LocationReport::created_at.desc())
        .order_by(LocationReport::id.desc())
        .paginate(15)
        .await?
        .appends(&filters)
        .map(|r| AdminReportRow {
            id: r.id,
            tracking_code: r.tracking_code,
            location_name: r
                .location
                .as_loaded()
                .map(|l| l.name.clone())
                .unwrap_or_default(),
            location_slug: r.location.as_loaded().map(|l| l.slug.clone()),
            reporter_name: r.reporter_name,
            reporter_contact: r.reporter_contact,
            report_type: r.report_type,
            description: r.description,
            evidence_photo_url: r.evidence_photo_path.map(|p| format!("/storage/{p}")),
            status: r.status,
            admin_notes: r.admin_notes,
            created_at: r.created_at.to_string(),
            handled_at: r.handled_at.map(|t| t.to_string()),
        });

    Ok(inertia::render(
        "Admin/Reports/Index",
        props! { reports, filters },
    ))
}

pub async fn update(
    mut report: LocationReport,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<UpdateReportStatusForm>,
) -> laravel::Result<Redirect> {
    update!(report {
        status: form.status,
        admin_notes: form.admin_notes.clone(),
        handled_by: user.id,
        handled_at: laravel::now(),
    })
    .await?;

    record_activity(
        user.id,
        "update_report",
        "report",
        report.id,
        &format!(
            "Memperbarui status laporan {} menjadi {:?}",
            report.tracking_code, form.status
        ),
        Some(serde_json::json!({
            "tracking_code": report.tracking_code,
            "status": form.status,
            "admin_notes": form.admin_notes,
        })),
    )
    .await?;

    Ok(Redirect::to("/admin/reports").with("status", "Status laporan berhasil diperbarui."))
}
