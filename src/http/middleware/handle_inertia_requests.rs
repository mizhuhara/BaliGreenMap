use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{User, UserRole};

#[derive(Serialize)]
pub struct SharedAuthUser {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub role: UserRole,
    pub is_admin: bool,
}

impl From<User> for SharedAuthUser {
    fn from(user: User) -> Self {
        let is_admin = user.is_admin();

        Self {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            is_admin,
        }
    }
}

#[derive(Serialize)]
pub struct SharedAuth {
    pub user: Option<SharedAuthUser>,
}

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let auth = SharedAuth {
            user: user.filter(|u| u.is_active).map(SharedAuthUser::from),
        };

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            auth => auth,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }
}
