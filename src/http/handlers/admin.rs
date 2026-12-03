use laravel::db::{self, col, values};
use laravel::hash::{self, Password, PasswordHash};
use laravel::prelude::*;
use laravel::view::View;
use serde::{Deserialize, Serialize};

use crate::http::handlers::portfolio::{FlashMessage, ProjectRow};

#[derive(Debug, db::FromRow)]
struct AdminUserRow {
    id: u32,
    nama: String,
    email: String,
    password: PasswordHash,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct AdminSession {
    id: u32,
    nama: String,
    email: String,
}

#[derive(Debug, db::FromRow, Serialize)]
pub struct MessageRow {
    pub id: u32,
    pub nama: String,
    pub email: String,
    pub subjek: String,
    pub pesan: String,
    pub dibaca: bool,
}

#[laravel::input]
pub struct LoginInput {
    pub email: Option<String>,
    pub password: Option<Password>,
}

#[laravel::input]
pub struct AddProjectInput {
    pub kode: Option<String>,
    pub judul: Option<String>,
    pub kategori: Option<String>,
    pub tahun: Option<String>,
    pub ringkasan: Option<String>,
    pub tech_stack: Option<String>,
    pub url_live: Option<String>,
    pub url_repo: Option<String>,
    #[serde(default)]
    pub is_featured: bool,
}

#[laravel::input]
pub struct IdInput {
    pub id: Option<u32>,
}

fn set_flash(session: &Session, kind: &str, message: impl Into<String>) {
    session.put(
        "admin_flash",
        FlashMessage {
            kind: kind.to_owned(),
            message: message.into(),
        },
    );
}

pub async fn index(session: Session) -> View {
    let admin: Option<AdminSession> = session.get("portofolio_admin");
    let is_logged_in = admin.is_some();
    let flash: Option<FlashMessage> = session.pull("admin_flash");
    let current_year = 1970
        + std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_secs() / 31_557_600)
            .unwrap_or(56);

    let (projects, messages) = if is_logged_in {
        let projects: Vec<ProjectRow> = db::table("projects")
            .order_by(col("is_featured").desc())
            .order_by("urutan")
            .order_by(col("id").desc())
            .get()
            .await
            .unwrap_or_default();

        let messages: Vec<MessageRow> = db::table("messages")
            .order_by(col("id").desc())
            .get()
            .await
            .unwrap_or_default();

        (projects, messages)
    } else {
        (Vec::new(), Vec::new())
    };

    let project_count = projects.len();
    let message_count = messages.len();

    view(
        "admin",
        data! {
            is_logged_in,
            admin,
            projects,
            messages,
            project_count,
            message_count,
            flash,
            current_year,
        },
    )
}

pub async fn login(session: Session, request: Request) -> Redirect {
    let input = match request.parse::<LoginInput>() {
        Ok(data) => data,
        Err(_) => {
            set_flash(&session, "error", "Email atau password salah.");
            return Redirect::to("/admin");
        }
    };

    let email = input.email.unwrap_or_default().trim().to_owned();
    let Some(password) = input.password else {
        set_flash(&session, "error", "Email atau password salah.");
        return Redirect::to("/admin");
    };

    let admin_opt: Option<AdminUserRow> = db::table("admin_users")
        .filter(col("email").eq(&email))
        .first()
        .await
        .ok()
        .flatten();

    if let Some(admin) = admin_opt {
        if hash::check(&password, &admin.password).await {
            let _ = session.regenerate();
            let nama = admin.nama.clone();
            session.put(
                "portofolio_admin",
                AdminSession {
                    id: admin.id,
                    nama: admin.nama,
                    email: admin.email,
                },
            );
            set_flash(&session, "success", format!("Selamat datang kembali, {nama}."));
            return Redirect::to("/admin");
        }
    }

    set_flash(&session, "error", "Email atau password salah.");
    Redirect::to("/admin")
}

pub async fn logout(session: Session) -> Redirect {
    session.forget("portofolio_admin");
    set_flash(&session, "success", "Anda telah keluar dari Admin CMS.");
    Redirect::to("/admin")
}

pub async fn store_project(session: Session, request: Request) -> Redirect {
    if !session.has("portofolio_admin") {
        return Redirect::to("/admin");
    }

    let input = match request.parse::<AddProjectInput>() {
        Ok(data) => data,
        Err(_) => {
            set_flash(&session, "error", "Data proyek tidak valid.");
            return Redirect::to("/admin");
        }
    };

    let kode = input
        .kode
        .map(|s| s.trim().to_owned())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "PRJ-NEW".to_owned());
    let judul = input.judul.unwrap_or_default().trim().to_owned();
    let kategori_raw = input.kategori.unwrap_or_else(|| "WEB".to_owned());
    let kategori = match kategori_raw.as_str() {
        "WEB" | "AI & ML" | "INFRA" | "DESIGN" => kategori_raw,
        _ => "WEB".to_owned(),
    };
    let tahun = input
        .tahun
        .map(|s| s.trim().to_owned())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "2026".to_owned());
    let ringkasan = input.ringkasan.unwrap_or_default().trim().to_owned();
    let tech_stack = input.tech_stack.unwrap_or_default().trim().to_owned();
    let url_live = input
        .url_live
        .map(|s| s.trim().to_owned())
        .filter(|s| !s.is_empty());
    let url_repo = input
        .url_repo
        .map(|s| s.trim().to_owned())
        .filter(|s| !s.is_empty());

    if judul.is_empty() || ringkasan.is_empty() {
        set_flash(&session, "error", "Judul dan ringkasan proyek wajib diisi.");
        return Redirect::to("/admin");
    }

    let result = db::table("projects")
        .insert(values! {
            kode: kode,
            judul: &judul,
            kategori: kategori,
            tahun: tahun,
            ringkasan: ringkasan,
            tech_stack: tech_stack,
            url_live: url_live,
            url_repo: url_repo,
            is_featured: input.is_featured,
            urutan: 10_i32,
        })
        .await;

    match result {
        Ok(_) => set_flash(
            &session,
            "success",
            format!("Proyek \"{judul}\" berhasil ditambahkan."),
        ),
        Err(_) => set_flash(&session, "error", "Gagal menambahkan proyek."),
    }

    Redirect::to("/admin")
}

pub async fn delete_project(session: Session, request: Request) -> Redirect {
    if !session.has("portofolio_admin") {
        return Redirect::to("/admin");
    }

    if let Ok(input) = request.parse::<IdInput>() {
        if let Some(id) = input.id.filter(|&id| id > 0) {
            let _ = db::table("projects").filter(col("id").eq(id)).delete().await;
            set_flash(&session, "success", "Proyek berhasil dihapus.");
        }
    }

    Redirect::to("/admin")
}

pub async fn read_message(session: Session, request: Request) -> Redirect {
    if !session.has("portofolio_admin") {
        return Redirect::to("/admin");
    }

    if let Ok(input) = request.parse::<IdInput>() {
        if let Some(id) = input.id.filter(|&id| id > 0) {
            let _ = db::table("messages")
                .filter(col("id").eq(id))
                .update(values! { dibaca: true })
                .await;
        }
    }

    Redirect::to("/admin#messages")
}

pub async fn delete_message(session: Session, request: Request) -> Redirect {
    if !session.has("portofolio_admin") {
        return Redirect::to("/admin");
    }

    if let Ok(input) = request.parse::<IdInput>() {
        if let Some(id) = input.id.filter(|&id| id > 0) {
            let _ = db::table("messages").filter(col("id").eq(id)).delete().await;
            set_flash(&session, "success", "Pesan dihapus.");
        }
    }

    Redirect::to("/admin#messages")
}
