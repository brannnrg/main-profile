use laravel::db::{self, col, values};
use laravel::prelude::*;
use laravel::view::View;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FlashMessage {
    pub kind: String,
    pub message: String,
}

#[derive(Debug, db::FromRow, Serialize)]
pub struct ProjectRow {
    pub id: u32,
    pub kode: String,
    pub judul: String,
    pub kategori: String,
    pub tahun: String,
    pub ringkasan: String,
    pub tech_stack: String,
    pub url_live: Option<String>,
    pub url_repo: Option<String>,
    pub is_featured: bool,
    pub urutan: i32,
}

#[derive(Debug, Serialize)]
pub struct ProjectView {
    pub id: u32,
    pub kode: String,
    pub judul: String,
    pub kategori: String,
    pub tahun: String,
    pub ringkasan: String,
    pub tech_stack: String,
    pub stacks: Vec<String>,
    pub url_live: String,
    pub url_repo: String,
    pub dir_anim: &'static str,
}

#[laravel::input]
pub struct ContactInput {
    pub nama: Option<String>,
    pub email: Option<String>,
    pub subjek: Option<String>,
    pub pesan: Option<String>,
}

fn truncate_chars(s: &str, max_chars: usize) -> String {
    s.chars().take(max_chars).collect()
}

fn is_valid_email(email: &str) -> bool {
    let parts: Vec<&str> = email.split('@').collect();
    parts.len() == 2
        && !parts[0].is_empty()
        && parts[1].contains('.')
        && !parts[1].starts_with('.')
        && !parts[1].ends_with('.')
}

pub async fn index(session: Session) -> View {
    let query_result: laravel::Result<Vec<ProjectRow>> = db::table("projects")
        .order_by(col("is_featured").desc())
        .order_by("urutan")
        .order_by(col("id").desc())
        .get()
        .await;

    let (projects, db_error) = match query_result {
        Ok(rows) => {
            let mapped = rows
                .into_iter()
                .enumerate()
                .map(|(idx, p)| {
                    let stacks = p
                        .tech_stack
                        .split(',')
                        .map(str::trim)
                        .filter(|s| !s.is_empty())
                        .map(str::to_owned)
                        .collect();

                    ProjectView {
                        id: p.id,
                        kode: p.kode,
                        judul: p.judul,
                        kategori: p.kategori,
                        tahun: p.tahun,
                        ringkasan: p.ringkasan,
                        tech_stack: p.tech_stack,
                        stacks,
                        url_live: p.url_live.unwrap_or_default(),
                        url_repo: p.url_repo.unwrap_or_default(),
                        dir_anim: if idx % 2 == 0 {
                            "diag-left"
                        } else {
                            "diag-right"
                        },
                    }
                })
                .collect();
            (mapped, false)
        }
        Err(_) => (Vec::new(), true),
    };

    let total_projects = projects.len();
    let total_projects_padded = format!("{total_projects:02}");
    let flash: Option<FlashMessage> = session.pull("portfolio_flash");
    let current_year = 1970
        + std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_secs() / 31_557_600)
            .unwrap_or(56);

    view(
        "home",
        data! {
            projects,
            total_projects,
            total_projects_padded,
            db_error,
            flash,
            current_year,
        },
    )
}

pub async fn contact(session: Session, request: Request) -> Redirect {
    let input = match request.parse::<ContactInput>() {
        Ok(data) => data,
        Err(_) => {
            session.put(
                "portfolio_flash",
                FlashMessage {
                    kind: "error".to_owned(),
                    message: "Input formulir tidak valid. Silakan coba lagi.".to_owned(),
                },
            );
            return Redirect::to("/#contact");
        }
    };

    let nama = input.nama.unwrap_or_default().trim().to_owned();
    let email = input.email.unwrap_or_default().trim().to_owned();
    let subjek_raw = input.subjek.unwrap_or_default().trim().to_owned();
    let pesan = input.pesan.unwrap_or_default().trim().to_owned();

    if nama.chars().count() < 2 || !is_valid_email(&email) || pesan.chars().count() < 5 {
        session.put(
            "portfolio_flash",
            FlashMessage {
                kind: "error".to_owned(),
                message: "Pastikan nama, email valid, dan pesan (min. 5 karakter) sudah diisi."
                    .to_owned(),
            },
        );
        return Redirect::to("/#contact");
    }

    let subjek = if subjek_raw.is_empty() {
        "Pesan Profil".to_owned()
    } else {
        subjek_raw
    };

    let insert_result = db::table("messages")
        .insert(values! {
            nama: truncate_chars(&nama, 100),
            email: truncate_chars(&email, 120),
            subjek: truncate_chars(&subjek, 150),
            pesan: truncate_chars(&pesan, 2000),
        })
        .await;

    match insert_result {
        Ok(_) => {
            session.put(
                "portfolio_flash",
                FlashMessage {
                    kind: "success".to_owned(),
                    message: "Pesan berhasil terkirim! Terima kasih, Ergi akan segera membalas."
                        .to_owned(),
                },
            );
        }
        Err(_) => {
            session.put(
                "portfolio_flash",
                FlashMessage {
                    kind: "error".to_owned(),
                    message: "Gagal menyimpan pesan. Silakan coba lagi.".to_owned(),
                },
            );
        }
    }

    Redirect::to("/#contact")
}
