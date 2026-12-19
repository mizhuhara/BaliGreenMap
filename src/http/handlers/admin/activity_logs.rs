use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{ActivityLog, AdminPolicy, User};

#[derive(Serialize)]
pub struct AdminActivityLogRow {
    pub id: i64,
    pub actor_name: String,
    pub action: String,
    pub subject_type: String,
    pub subject_id: i64,
    pub summary: String,
    pub created_at: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::view_activity_logs, ()).await?;

    let logs = ActivityLog::query()
        .with(ActivityLog::actor)
        .order_by(ActivityLog::created_at.desc())
        .order_by(ActivityLog::id.desc())
        .paginate(20)
        .await?
        .map(|l| AdminActivityLogRow {
            id: l.id,
            actor_name: l
                .actor
                .as_loaded()
                .and_then(|o| o.as_ref().map(|u| u.name.clone()))
                .unwrap_or_else(|| "Sistem".to_owned()),
            action: l.action,
            subject_type: l.subject_type,
            subject_id: l.subject_id,
            summary: l.summary,
            created_at: l.created_at.to_string(),
        });

    Ok(inertia::render("Admin/ActivityLogs", props! { logs }))
}
