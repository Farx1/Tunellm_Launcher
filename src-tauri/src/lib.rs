use serde::{Deserialize, Serialize};
use std::process::Command;
use std::path::Path;
use tauri::Manager;

// Import du module Ollama
mod ollama;
use ollama::{OllamaClient, OllamaModel};

// Types pour les résultats de recherche
#[derive(Debug, Serialize, Deserialize)]
pub struct SearchResult {
    pub id: String,
    pub title: String,
    pub subtitle: String,
    pub icon: Option<String>,
    pub result_type: String, // 'app', 'file', 'command', 'ai'
    pub action: Option<String>,
    pub metadata: Option<serde_json::Value>,
}

// Commande pour rechercher des applications
#[tauri::command]
async fn search_applications(query: String) -> Result<Vec<SearchResult>, String> {
    let mut results = Vec::new();
    
    // Simulation de recherche d'applications
    // Dans une vraie implémentation, on scannerait les dossiers d'applications
    let mock_apps = vec![
        ("Visual Studio Code", "/Applications/Visual Studio Code.app", "💻"),
        ("Chrome", "/Applications/Google Chrome.app", "🌐"),
        ("Terminal", "/Applications/Utilities/Terminal.app", "⚡"),
        ("Finder", "/System/Applications/Finder.app", "📁"),
        ("Spotify", "/Applications/Spotify.app", "🎵"),
        ("Slack", "/Applications/Slack.app", "💬"),
        ("Discord", "/Applications/Discord.app", "🎮"),
        ("Photoshop", "/Applications/Adobe Photoshop 2024.app", "🎨"),
    ];

    for (name, path, icon) in mock_apps {
        if name.to_lowercase().contains(&query.to_lowercase()) {
            results.push(SearchResult {
                id: format!("app-{}", name),
                title: name.to_string(),
                subtitle: path.to_string(),
                icon: Some(icon.to_string()),
                result_type: "app".to_string(),
                action: Some(format!("launch:{}", path)),
                metadata: Some(serde_json::json!({
                    "path": path
                })),
            });
        }
    }

    Ok(results)
}

// Commande pour rechercher des fichiers
#[tauri::command]
async fn search_files(query: String) -> Result<Vec<SearchResult>, String> {
    let mut results = Vec::new();
    
    // Simulation de recherche de fichiers
    let mock_files = vec![
        ("Document.pdf", "~/Documents/Document.pdf", "📄"),
        ("Presentation.pptx", "~/Documents/Presentation.pptx", "📊"),
        ("Spreadsheet.xlsx", "~/Documents/Spreadsheet.xlsx", "📈"),
        ("Image.jpg", "~/Pictures/Image.jpg", "🖼️"),
    ];

    for (name, path, icon) in mock_files {
        if name.to_lowercase().contains(&query.to_lowercase()) {
            results.push(SearchResult {
                id: format!("file-{}", name),
                title: name.to_string(),
                subtitle: path.to_string(),
                icon: Some(icon.to_string()),
                result_type: "file".to_string(),
                action: Some(format!("open:{}", path)),
                metadata: Some(serde_json::json!({
                    "path": path
                })),
            });
        }
    }

    Ok(results)
}

// Commande pour lancer une application
#[tauri::command]
async fn launch_application(path: String) -> Result<(), String> {
    println!("Lancement de l'application: {}", path);
    
    // Simulation de lancement d'application
    // Dans une vraie implémentation, on utiliserait les APIs système appropriées
    match std::env::consts::OS {
        "windows" => {
            // Windows: utiliser start ou explorer
            let output = Command::new("cmd")
                .args(&["/C", "start", "", &path])
                .output()
                .map_err(|e| format!("Erreur lors du lancement: {}", e))?;
            
            if !output.status.success() {
                return Err("Impossible de lancer l'application".to_string());
            }
        },
        "macos" => {
            // macOS: utiliser open
            let output = Command::new("open")
                .arg(&path)
                .output()
                .map_err(|e| format!("Erreur lors du lancement: {}", e))?;
            
            if !output.status.success() {
                return Err("Impossible de lancer l'application".to_string());
            }
        },
        "linux" => {
            // Linux: utiliser xdg-open ou gtk-launch
            let output = Command::new("xdg-open")
                .arg(&path)
                .output()
                .map_err(|e| format!("Erreur lors du lancement: {}", e))?;
            
            if !output.status.success() {
                return Err("Impossible de lancer l'application".to_string());
            }
        },
        _ => return Err("Système d'exploitation non supporté".to_string()),
    }
    
    Ok(())
}

// Commande pour ouvrir un fichier
#[tauri::command]
async fn open_file(path: String) -> Result<(), String> {
    println!("Ouverture du fichier: {}", path);
    
    // Expansion du chemin si nécessaire
    let expanded_path = if path.starts_with("~/") {
        let home = std::env::var("HOME").map_err(|_| "Impossible de trouver le dossier home")?;
        path.replacen("~/", &format!("{}/", home), 1)
    } else {
        path
    };

    // Vérifier que le fichier existe
    if !Path::new(&expanded_path).exists() {
        return Err("Le fichier n'existe pas".to_string());
    }

    // Ouvrir le fichier avec l'application par défaut
    match std::env::consts::OS {
        "windows" => {
            let output = Command::new("cmd")
                .args(&["/C", "start", "", &expanded_path])
                .output()
                .map_err(|e| format!("Erreur lors de l'ouverture: {}", e))?;
            
            if !output.status.success() {
                return Err("Impossible d'ouvrir le fichier".to_string());
            }
        },
        "macos" => {
            let output = Command::new("open")
                .arg(&expanded_path)
                .output()
                .map_err(|e| format!("Erreur lors de l'ouverture: {}", e))?;
            
            if !output.status.success() {
                return Err("Impossible d'ouvrir le fichier".to_string());
            }
        },
        "linux" => {
            let output = Command::new("xdg-open")
                .arg(&expanded_path)
                .output()
                .map_err(|e| format!("Erreur lors de l'ouverture: {}", e))?;
            
            if !output.status.success() {
                return Err("Impossible d'ouvrir le fichier".to_string());
            }
        },
        _ => return Err("Système d'exploitation non supporté".to_string()),
    }
    
    Ok(())
}

// Commande pour exécuter une commande système
#[tauri::command]
async fn execute_command(command: String) -> Result<String, String> {
    println!("Exécution de la commande: {}", command);
    
    // Simulation de commandes intégrées
    match command.as_str() {
        "calc" => {
            // Ouvrir la calculatrice
            match std::env::consts::OS {
                "windows" => {
                    Command::new("calc").spawn()
                        .map_err(|e| format!("Erreur: {}", e))?;
                },
                "macos" => {
                    Command::new("open").arg("-a").arg("Calculator").spawn()
                        .map_err(|e| format!("Erreur: {}", e))?;
                },
                "linux" => {
                    Command::new("gnome-calculator").spawn()
                        .map_err(|e| format!("Erreur: {}", e))?;
                },
                _ => return Err("Calculatrice non disponible sur ce système".to_string()),
            }
            Ok("Calculatrice ouverte".to_string())
        },
        "clock" => {
            Ok(format!("Il est actuellement {}", chrono::Local::now().format("%H:%M:%S")))
        },
        "weather" => {
            Ok("Météo: Ensoleillé, 22°C".to_string()) // Simulation
        },
        "translate" => {
            Ok("Traducteur: Fonctionnalité à venir".to_string())
        },
        _ => Err("Commande non reconnue".to_string()),
    }
}

// Commande pour les requêtes IA avec Ollama
#[tauri::command]
async fn handle_ai_query(query: String) -> Result<String, String> {
    println!("Requête IA: {}", query);
    
    let client = OllamaClient::with_default_config();
    
    // Vérifier si Ollama est disponible
    match client.is_available().await {
        Ok(true) => {
            // Ollama est disponible, utiliser le vrai LLM
            let prompt = format!(
                "Tu es un assistant IA intégré dans un launcher intelligent. \
                Réponds de manière concise et utile à cette question: {}",
                query
            );
            
            match client.generate(prompt, None).await {
                Ok(response) => Ok(response),
                Err(e) => {
                    println!("Erreur Ollama: {}", e);
                    // Fallback vers une réponse simulée
                    Ok(format!("Erreur de connexion avec Ollama: {}. Veuillez vérifier que Ollama est installé et en cours d'exécution.", e))
                }
            }
        },
        Ok(false) => {
            // Ollama n'est pas disponible, utiliser une réponse simulée
            let response = match query.to_lowercase().as_str() {
                q if q.contains("bonjour") || q.contains("hello") => "Bonjour ! Comment puis-je vous aider ?",
                q if q.contains("heure") => &format!("Il est actuellement {}", chrono::Local::now().format("%H:%M:%S")),
                q if q.contains("météo") => "La météo est ensoleillée avec une température de 22°C.",
                q if q.contains("calcul") => "Je peux vous aider avec des calculs. Utilisez la commande 'calc' pour ouvrir la calculatrice.",
                q if q.contains("ollama") || q.contains("llama") => "Pour utiliser l'IA avancée, installez Ollama et téléchargez un modèle comme Llama 2.",
                _ => "Je suis un assistant IA intégré au launcher. Pour des réponses plus intelligentes, installez Ollama avec un modèle comme Llama 2.",
            };
            Ok(response.to_string())
        },
        Err(e) => {
            println!("Erreur de vérification Ollama: {}", e);
            Ok(format!("Ollama non disponible: {}. Installez Ollama pour utiliser l'IA avancée.", e))
        }
    }
}

// Commandes pour gérer Ollama
#[tauri::command]
async fn check_ollama_status() -> Result<bool, String> {
    let client = OllamaClient::with_default_config();
    client.is_available().await
}

#[tauri::command]
async fn list_ollama_models() -> Result<Vec<OllamaModel>, String> {
    let client = OllamaClient::with_default_config();
    client.list_models().await
}

#[tauri::command]
async fn pull_ollama_model(model_name: String) -> Result<(), String> {
    let client = OllamaClient::with_default_config();
    client.pull_model(model_name).await
}

#[tauri::command]
async fn delete_ollama_model(model_name: String) -> Result<(), String> {
    let client = OllamaClient::with_default_config();
    client.delete_model(model_name).await
}

#[tauri::command]
async fn generate_with_ollama(prompt: String, model: Option<String>) -> Result<String, String> {
    let client = OllamaClient::with_default_config();
    client.generate(prompt, model).await
}

// Commande pour obtenir les informations système
#[tauri::command]
async fn get_system_info() -> Result<serde_json::Value, String> {
    let info = serde_json::json!({
        "os": std::env::consts::OS,
        "arch": std::env::consts::ARCH,
        "family": std::env::consts::FAMILY,
        "version": env!("CARGO_PKG_VERSION"),
        "home_dir": std::env::var("HOME").unwrap_or_else(|_| "Unknown".to_string()),
    });
    
    Ok(info)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            search_applications,
            search_files,
            launch_application,
            open_file,
            execute_command,
            handle_ai_query,
            check_ollama_status,
            list_ollama_models,
            pull_ollama_model,
            delete_ollama_model,
            generate_with_ollama,
            get_system_info
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
