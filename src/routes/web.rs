use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::{admin, auth, home};
use crate::http::middleware::require_admin;

pub fn routes(route: &mut Router) {
    route.get("/", home::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::sessions::create);
        route
            .post("/login", auth::sessions::store)
            .middleware(Throttle::per_minute(5).bucket("login"));
        route.get("/register", auth::registrations::create);
        route
            .post("/register", auth::registrations::store)
            .middleware(Throttle::per_minute(5).bucket("register"));
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::sessions::destroy);
    });

    route
        .prefix("/admin")
        .middleware((Authenticate, require_admin))
        .group(|route| {
            route.get("/", admin::dashboard::show);
        });

    route.fallback(async || laravel::abort(404));
}
