use serde::{Deserialize, Serialize};
use std::collections::HashMap;

// Types pour l'API Ollama
#[derive(Debug, Serialize, Deserialize)]
pub struct OllamaRequest {
    pub model: String,
    pub prompt: String,
    pub stream: bool,
    pub options: Option<HashMap<String, serde_json::Value>>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct OllamaResponse {
    pub model: String,
    pub created_at: String,
    pub response: String,
    pub done: bool,
    pub context: Option<Vec<i32>>,
    pub total_duration: Option<u64>,
    pub load_duration: Option<u64>,
    pub prompt_eval_count: Option<u32>,
    pub prompt_eval_duration: Option<u64>,
    pub eval_count: Option<u32>,
    pub eval_duration: Option<u64>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct OllamaModel {
    pub name: String,
    pub modified_at: String,
    pub size: u64,
    pub digest: String,
    pub details: Option<OllamaModelDetails>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct OllamaModelDetails {
    pub parent_model: Option<String>,
    pub format: Option<String>,
    pub family: Option<String>,
    pub families: Option<Vec<String>>,
    pub parameter_size: Option<String>,
    pub quantization_level: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct OllamaModelsResponse {
    pub models: Vec<OllamaModel>,
}

// Configuration pour Ollama
#[derive(Debug, Clone)]
pub struct OllamaConfig {
    pub base_url: String,
    pub default_model: String,
    pub timeout_seconds: u64,
}

impl Default for OllamaConfig {
    fn default() -> Self {
        Self {
            base_url: "http://localhost:11434".to_string(),
            default_model: "llama2".to_string(),
            timeout_seconds: 30,
        }
    }
}

// Client Ollama
pub struct OllamaClient {
    config: OllamaConfig,
    client: reqwest::Client,
}

impl OllamaClient {
    pub fn new(config: OllamaConfig) -> Self {
        let client = reqwest::Client::builder()
            .timeout(std::time::Duration::from_secs(config.timeout_seconds))
            .build()
            .unwrap_or_else(|_| reqwest::Client::new());

        Self { config, client }
    }

    pub fn with_default_config() -> Self {
        Self::new(OllamaConfig::default())
    }

    // Vérifier si Ollama est disponible
    pub async fn is_available(&self) -> Result<bool, String> {
        match self.client.get(&format!("{}/api/tags", self.config.base_url)).send().await {
            Ok(response) => Ok(response.status().is_success()),
            Err(e) => Err(format!("Ollama non disponible: {}", e)),
        }
    }

    // Lister les modèles disponibles
    pub async fn list_models(&self) -> Result<Vec<OllamaModel>, String> {
        let response = self
            .client
            .get(&format!("{}/api/tags", self.config.base_url))
            .send()
            .await
            .map_err(|e| format!("Erreur lors de la requête: {}", e))?;

        if !response.status().is_success() {
            return Err(format!("Erreur HTTP: {}", response.status()));
        }

        let models_response: OllamaModelsResponse = response
            .json()
            .await
            .map_err(|e| format!("Erreur lors du parsing JSON: {}", e))?;

        Ok(models_response.models)
    }

    // Générer une réponse avec un modèle
    pub async fn generate(&self, prompt: String, model: Option<String>) -> Result<String, String> {
        let model_name = model.unwrap_or_else(|| self.config.default_model.clone());
        
        let request = OllamaRequest {
            model: model_name.clone(),
            prompt,
            stream: false,
            options: None,
        };

        let response = self
            .client
            .post(&format!("{}/api/generate", self.config.base_url))
            .json(&request)
            .send()
            .await
            .map_err(|e| format!("Erreur lors de la requête: {}", e))?;

        if !response.status().is_success() {
            return Err(format!("Erreur HTTP: {}", response.status()));
        }

        let ollama_response: OllamaResponse = response
            .json()
            .await
            .map_err(|e| format!("Erreur lors du parsing JSON: {}", e))?;

        Ok(ollama_response.response)
    }

    // Générer une réponse avec streaming (pour les réponses longues)
    pub async fn generate_stream(&self, prompt: String, model: Option<String>) -> Result<Vec<String>, String> {
        let model_name = model.unwrap_or_else(|| self.config.default_model.clone());
        
        let request = OllamaRequest {
            model: model_name.clone(),
            prompt,
            stream: true,
            options: None,
        };

        let response = self
            .client
            .post(&format!("{}/api/generate", self.config.base_url))
            .json(&request)
            .send()
            .await
            .map_err(|e| format!("Erreur lors de la requête: {}", e))?;

        if !response.status().is_success() {
            return Err(format!("Erreur HTTP: {}", response.status()));
        }

        let text = response
            .text()
            .await
            .map_err(|e| format!("Erreur lors de la lecture de la réponse: {}", e))?;

        // Parser les réponses streaming
        let mut responses = Vec::new();
        for line in text.lines() {
            if let Ok(ollama_response) = serde_json::from_str::<OllamaResponse>(line) {
                responses.push(ollama_response.response);
                if ollama_response.done {
                    break;
                }
            }
        }

        Ok(responses)
    }

    // Télécharger un modèle
    pub async fn pull_model(&self, model_name: String) -> Result<(), String> {
        let request = serde_json::json!({
            "name": model_name,
            "stream": false
        });

        let response = self
            .client
            .post(&format!("{}/api/pull", self.config.base_url))
            .json(&request)
            .send()
            .await
            .map_err(|e| format!("Erreur lors de la requête: {}", e))?;

        if !response.status().is_success() {
            return Err(format!("Erreur HTTP: {}", response.status()));
        }

        Ok(())
    }

    // Supprimer un modèle
    pub async fn delete_model(&self, model_name: String) -> Result<(), String> {
        let request = serde_json::json!({
            "name": model_name
        });

        let response = self
            .client
            .delete(&format!("{}/api/delete", self.config.base_url))
            .json(&request)
            .send()
            .await
            .map_err(|e| format!("Erreur lors de la requête: {}", e))?;

        if !response.status().is_success() {
            return Err(format!("Erreur HTTP: {}", response.status()));
        }

        Ok(())
    }
}

// Fonctions utilitaires pour l'intégration avec Tauri
pub fn create_ollama_client() -> OllamaClient {
    OllamaClient::with_default_config()
}

pub fn create_ollama_client_with_config(base_url: String, default_model: String) -> OllamaClient {
    let config = OllamaConfig {
        base_url,
        default_model,
        timeout_seconds: 30,
    };
    OllamaClient::new(config)
}
