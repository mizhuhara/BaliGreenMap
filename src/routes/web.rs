use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::Throttle;
use laravel::prelude::*;

use crate::http::handlers::{
    admin, auth, home, locations, map, my_contributions, reports, submissions,
};
use crate::http::middleware::require_admin;

pub fn routes(route: &mut Router) {
    route.get("/", home::show);
    route.get("/map", map::show);
    route.get("/locations/{location}", locations::show);
    route
        .post("/locations/{location}/reports", reports::store)
        .middleware(Throttle::per_minute(10).bucket("reports"));

    route.get("/contribute", submissions::create);
    route
        .post("/contribute", submissions::store)
        .middleware(Throttle::per_minute(10).bucket("submissions"));
    route.get("/track", submissions::track);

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
        route.get("/my-contributions", my_contributions::index);
    });

    route
        .prefix("/admin")
        .middleware((Authenticate, require_admin))
        .group(|route| {
            route.get("/", admin::dashboard::show);

            route.get("/categories", admin::categories::index);
            route.post("/categories", admin::categories::store);
            route.put("/categories/{category}", admin::categories::update);
            route.delete("/categories/{category}", admin::categories::destroy);

            route.get("/regencies", admin::regencies::index);
            route.post("/regencies", admin::regencies::store);
            route.put("/regencies/{regency}", admin::regencies::update);
            route.delete("/regencies/{regency}", admin::regencies::destroy);

            route.get("/locations", admin::locations::index);
            route.get("/locations/create", admin::locations::create);
            route.post("/locations", admin::locations::store);
            route.get("/locations/{location}/edit", admin::locations::edit);
            route.put("/locations/{location}", admin::locations::update);
            route.post("/locations/{location}", admin::locations::update);
            route.delete("/locations/{location}", admin::locations::destroy);

            route.post("/locations/{location}/photos", admin::location_photos::store);
            route.patch(
                "/locations/{location}/photos/{photo}",
                admin::location_photos::update,
            );
            route.delete(
                "/locations/{location}/photos/{photo}",
                admin::location_photos::destroy,
            );

            route.get("/submissions", admin::submissions::index);
            route.get("/submissions/{submission}", admin::submissions::show);
            route.patch("/submissions/{submission}", admin::submissions::update);

            route.get("/reports", admin::reports::index);
            route.patch("/reports/{report}", admin::reports::update);

            route.get("/activity-logs", admin::activity_logs::index);
        });

    route.fallback(async || laravel::abort(404));
}
