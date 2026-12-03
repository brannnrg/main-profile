use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{admin, portfolio};

pub fn routes(route: &mut Router) {
    route.get("/", portfolio::index);
    route.post("/", portfolio::contact);
    route.post("/contact", portfolio::contact);

    route.get("/admin", admin::index);
    route.get("/admin.php", admin::index);
    route.post("/admin/login", admin::login);
    route.post("/admin/logout", admin::logout);
    route.post("/admin/projects", admin::store_project);
    route.post("/admin/projects/delete", admin::delete_project);
    route.post("/admin/messages/read", admin::read_message);
    route.post("/admin/messages/delete", admin::delete_message);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
