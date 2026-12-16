mod handle_inertia_requests;

use laravel::auth::Auth;
use laravel::http::{IntoResponse, Next, middleware};
use laravel::prelude::*;

use crate::models::{AdminPolicy, User};

pub use handle_inertia_requests::HandleInertiaRequests;

#[middleware]
pub async fn ensure_active_user(
    auth: Auth<User>,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    if let Some(user) = auth.user().await?
        && !user.is_active
    {
        auth.logout().await?;

        return Ok(Redirect::to("/login")
            .with("status", "Akun Anda sedang dinonaktifkan oleh administrator.")
            .into_response());
    }

    Ok(next.run(request).await)
}

#[middleware]
pub async fn require_admin(
    Authenticated(user): Authenticated<User>,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    user.authorize(AdminPolicy::view_dashboard, ()).await?;

    Ok(next.run(request).await)
}
