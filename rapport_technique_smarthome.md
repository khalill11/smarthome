# RAPPORT TECHNIQUE DE PROJET
## Plateforme IoT Smart Home Multi-Services et Système d'Analyse Prédictive avec Détection d'Anomalies en Temps Réel par Apprentissage Automatique

---

## 📝 Résumé / Abstract

Ce rapport présente la conception et la réalisation d'une plateforme IoT domotique (Smart Home) de bout en bout, hautement résiliente, sécurisée et intelligente. Le système se compose d'un microcontrôleur **ESP32** (firmware en C++) assurant la capture de télémétries environnementales (température, humidité, présence) et le contrôle d'actionneurs locaux (LEDs, Buzzer). Ces données sont transmises via le protocole asynchrone **MQTT** chiffré (MQTTS) à un broker cloud **HiveMQ**. Une architecture microservices composée d'un serveur backend asynchrone **Node.js (Express & Drizzle ORM)** et d'un service d'intelligence artificielle **FastAPI (Python)** traite ces données. Les métriques sont stockées de façon hybride dans une base de données relationnelle (**PostgreSQL**) pour les configurations utilisateur, et dans une base de données orientée séries temporelles (**InfluxDB**) pour les séries massives de télémétries. Un modèle de Machine Learning basé sur l'algorithme **Isolation Forest** (Forêt d'isolement) effectue une détection d'anomalies en ligne sur la télémétrie numérique, tandis qu'un moteur de règles d'automatisation dynamique permet de déclencher des alertes physiques locales ou des notifications Push mobiles.

---

## 🏛️ Chapitre 1 : Introduction et Objectifs Académiques

### 1.1 Contexte du Projet
La prolifération des objets connectés dans les environnements résidentiels a fait de la domotique (Smart Home) un pilier fondamental des villes intelligentes (Smart Cities). Cependant, la plupart des systèmes existants souffrent de silos technologiques, d'une absence de traitement prédictif en temps réel, ou de vulnérabilités critiques dans les protocoles de communication. 

Ce projet vise à concevoir une infrastructure IoT unifiée qui adresse trois défis majeurs du domaine :
1. **La Latence et l'Asynchronisme** : Transmission immédiate des états physiques sans surcharge réseau (Overhead).
2. **Le Stockage Scalable** : Séparation stricte entre les données relationnelles (utilisateurs, configurations, permissions) et les flux continus de capteurs.
3. **L'Intelligence Embarquée et Déportée** : Transition d'une domotique purement passive (basée sur des seuils statiques) vers une domotique adaptative capable d'identifier les pannes de capteurs ou les comportements environnementaux suspects via le Machine Learning.

### 1.2 Objectifs Pédagogiques et Industriels
* **Modélisation Multicouche** : Concevoir une architecture respectant le modèle de référence IoT (Matériel, Transport, Stockage, Métier, Présentation).
* **Sécurité By Design** : Intégrer l'authentification forte, le chiffrement de bout en bout (TLS v1.3) et le contrôle d'accès strict.
* **Intégration Hétérogène** : Faire collaborer des environnements techniques fondamentalement différents : microcontrôleur en C++, microservice analytique en Python/FastAPI, serveur d'API en Node.js/TypeScript, tableau de bord web sous React/Vite, et application mobile multiplateforme sous Expo (React Native).

---

## 🏗️ Chapitre 2 : Architecture Système Globale

L'infrastructure globale du projet repose sur un modèle à cinq couches logiques, assurant une séparation claire des responsabilités (Separation of Concerns).

### 2.1 Modèle à 5 Couches IoT
1. **Couche Physique / Matérielle (IoT Node)** : ESP32 câblé aux capteurs physiques (DHT11, PIR) et aux actionneurs (LEDs de statut, Buzzer de sécurité).
2. **Couche de Transport / Message Broker** : Protocole MQTT s'appuyant sur TLS (port 8883) via le service managé HiveMQ Cloud pour distribuer les messages de manière asynchrone et résiliente.
3. **Couche de Stockage (Hybride SQL / TSDB)** : 
   * **PostgreSQL** géré via l'ORM Drizzle pour l'état relationnel (Utilisateurs, Périphériques associés, Règles métier).
   * **InfluxDB 2.x** pour le stockage à haute fréquence des séries temporelles de capteurs.
4. **Couche Métier et Analyse (Core API & Machine Learning)** :
   * **Serveur API Node.js/TypeScript** : Point d'entrée pour les clients d'interface, passerelle MQTT, et moteur d'évaluation des règles.
   * **Service ML FastAPI (Python)** : Analyse les séries de télémétrie en temps réel à la recherche d'anomalies statistiques.
5. **Couche Application / Présentation (UI)** :
   * **Dashboard Web** (React, Vite, Tailwind CSS, Chart.js) pour une visualisation riche, des graphiques interactifs et le contrôle manuel en temps réel.
   * **Application Mobile** (Expo React Native) avec notifications Push instantanées.

### 2.2 Diagramme d'Architecture Globale (Mermaid)

Le diagramme ci-dessous illustre le flux bidirectionnel d'informations et les interactions réseau entre chaque composant système :

```mermaid
flowchart TB
    %% Nodes styling %%
    classDef hardware fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef broker fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef logic fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
    classDef storage fill:#efebe9,stroke:#5d4037,stroke-width:2px;
    classDef frontend fill:#fce4ec,stroke:#c2185b,stroke-width:2px;

    subgraph Couche_Physique [Couche Physique / Matérielle]
        ESP32["📟 ESP32 Microcontroller"]:::hardware
        DHT11["🌡️ Capteur Temp/Hum DHT11"]:::hardware
        PIR["👁️ Détecteur Mouvement PIR"]:::hardware
        LEDs["💡 Actuateurs: LED Rouge/Bleue"]:::hardware
        Buzzer["🔔 Alarme: Buzzer Actif"]:::hardware
        
        DHT11 --> ESP32
        PIR --> ESP32
        ESP32 --> LEDs
        ESP32 --> Buzzer
    end

    subgraph Couche_Transport [Couche Message Broker]
        HiveMQ["☁️ Broker MQTT (HiveMQ Cloud)\nProtocole MQTTS (Port 8883 - TLS)"]:::broker
    end

    subgraph Couche_Logique [Couche Traitement / Métier]
        APIServer["🟢 Serveur API (Node.js/TypeScript/Express)\nOrchestrateur & Rule Engine"]:::logic
        MLService["🐍 Service ML (FastAPI/Python)\nScikit-Learn (Isolation Forest)"]:::logic
    end

    subgraph Couche_Stockage [Couche Stockage Hybride]
        Postgres["🐘 PostgreSQL\n(Relationnel : Users, Devices, Rules)"]:::storage
        InfluxDB["📈 InfluxDB 2.x\n(Séries Temporelles : Télémétrie)"]:::storage
    end

    subgraph Couche_Application [Couche Présentation / UI]
        WebDash["💻 Dashboard Web (React/Vite)"]:::frontend
        MobileApp["📱 App Mobile (Expo React Native)"]:::frontend
    end

    %% Relations %%
    ESP32 -->|"MQTTS: Telemetry / Commands"| HiveMQ
    HiveMQ -->|"MQTT Bridge Client"| APIServer
    APIServer -->|"REST API / HTTP JSON"| MLService
    
    APIServer -->|"SQL / Drizzle ORM"| Postgres
    APIServer -->|"Séries Temporelles (Write/Query)"| InfluxDB
    
    WebDash -->|"HTTPS API / JWT & WebSockets"| APIServer
    MobileApp -->|"HTTPS API / JWT & Push Notifications"| APIServer
```

---

## 🔌 Chapitre 3 : Spécification du Firmware ESP32

Le module matériel utilise une puce **ESP32** programmée en C++ (framework Arduino). Il intègre les capteurs environnementaux et gère la liaison réseau WiFi et le client de messagerie MQTT.

### 3.1 Responsabilités logiques de l'appareil
* **Gestion du WiFi** : Connexion asynchrone automatique avec une boucle de reconnexion non bloquante.
* **Télémétrie Périodique** : Lecture du capteur DHT11 toutes les 5 secondes et envoi des données (Température, Humidité) sous forme de chaînes de caractères sur des topics MQTT structurés.
* **Réactivité Événementielle** : Détection des transitions d'état du capteur PIR (mouvement). Dès qu'un changement d'état est capté, le message est immédiatement poussé sur MQTT, garantissant une réactivité en millisecondes.
* **Priorité de Commande Manuelle (Overriding Logic)** :
  * Si l'utilisateur envoie une commande manuelle depuis l'interface (ex: `LED OFF`), le système active un drapeau temporaire d'inhibition (`suppressBlueFromMotionUntilPirLow = true`).
  * Ce mécanisme garantit que l'automatisme local (détection de mouvement allumant la LED) n'écrase pas immédiatement le choix explicite de l'utilisateur, et ce jusqu'à ce que le capteur de mouvement revienne au repos (`PIR = LOW`), réinitialisant ainsi l'automatisme.

### 3.2 Implémentation du Code (Extrait Principal)
Voici l'organisation de la boucle de contrôle de l'ESP32 :

```cpp
void loop() {
  if (!mqtt.connected()) connectMQTT();
  mqtt.loop();

  // Envoi périodique de la télémétrie (Température / Humidité)
  if (millis() - lastTelemetryMs >= telemetryInterval) {
    lastTelemetryMs = millis();

    float t = dht.readTemperature();
    float h = dht.readHumidity();

    if (!isnan(t)) {
      lastValidTempC = t;
      char tStr[12];
      dtostrf(t, 1, 2, tStr);
      mqtt.publish(topicTemp.c_str(), tStr);
      
      // Gestion de la réinitialisation automatique du signalement de température
      if (lastValidTempC <= 27.0f) {
        suppressTempAutoRed = false; // Réactive le comportement automatique
      }
      applyRedOutput();
    }
  }

  // Envoi immédiat lors d'un changement d'état du détecteur de mouvement
  int pirValue = digitalRead(pirPin);
  if (pirValue != lastPirState) {
    lastPirState = pirValue;
    mqtt.publish(topicMotion.c_str(), pirValue == HIGH ? "1" : "0");

    if (pirValue == HIGH) {
      Serial.println("Motion detected!");
      applyBlueOutput(true);
      
      // Alerte sonore locale si l'alarme de mouvement est armée
      if (espMotionAlarmLocal && !buzzerCommandedOn && !suppressMotionBeepUntilPirLow) {
        writeBuzzer(true);
        delay(100); // Bip d'alerte court
        writeBuzzer(false);
      }
    } else {
      // Retour au repos du capteur PIR : réinitialisation des verrous utilisateur
      suppressBlueFromMotionUntilPirLow = false;
      suppressMotionBeepUntilPirLow = false;
      applyBlueOutput(false);
    }
  }
}
```

---

## 🗄️ Chapitre 4 : Modélisation de la Base de Données Hybride

Un des points forts de cette architecture réside dans son stockage découplé.

### 4.1 Pourquoi stocker de manière hybride ?
* **PostgreSQL (Relationnel)** : Les données d'utilisateurs, les autorisations d'appareils et la configuration des moteurs de règles nécessitent une cohérence transactionnelle stricte (ACID). Les requêtes complexes utilisent des liaisons par clés étrangères (FOREIGN KEY) et tirent parti de la robustesse d'un moteur SQL relationnel.
* **InfluxDB (Séries Temporelles)** : Stocker chaque relevé de capteur toutes les 5 secondes pour des centaines de périphériques dans une BDD relationnelle classique entraînerait une fragmentation rapide de l'indexation et des performances dégradées lors de l'affichage de graphiques historiques. InfluxDB utilise un stockage de type *LSM Tree* optimisé pour les écritures séquentielles ultra-rapides et permet un requêtage agrégé natif (ex. moyenne horaire, max journalier) extrêmement rapide.

### 4.2 Schéma Physique Relationnel (Mermaid ERD)

Le diagramme d'entités-relations suivant détaille les tables PostgreSQL gérées par Drizzle ORM :

```mermaid
erDiagram
    Users {
        serial id PK
        text email "Unique"
        text password_hash
        timestamp created_at
    }

    Devices {
        serial id PK
        text name
        text hardware_id "Unique"
        integer user_id FK
        timestamp created_at
    }

    Rules {
        serial id PK
        integer user_id FK
        integer device_id FK
        text type
        boolean enabled
        string config
        timestamp created_at
    }

    NotificationEvents {
        serial id PK
        integer user_id FK
        integer device_id FK
        text title
        text message
        boolean read
        timestamp created_at
    }

    UserSettings {
        serial id PK
        integer user_id FK "Unique"
        boolean enable_email_alerts
        boolean enable_push_alerts
        text theme_preference
    }

    Users ||--o{ Devices : "possede"
    Users ||--o{ Rules : "definit"
    Users ||--o{ NotificationEvents : "recoit"
    Users ||--o| UserSettings : "possede"
    Devices ||--o{ Rules : "associe"
    Devices ||--o{ NotificationEvents : "genere"
```

---

## 🧠 Chapitre 5 : Algorithmes de Détection d'Anomalies (Machine Learning)

Au lieu de se contenter de règles statiques simples (comme : *déclencher une alerte si la température dépasse 35°C*), la plateforme intègre un microservice d'analyse comportementale dynamique. 

Le service de Machine Learning, développé avec **FastAPI** en Python, héberge deux modèles analytiques s'exécutant de manière isolée pour chaque appareil :

### 5.1 Détection d'Anomalies Numériques : Isolation Forest
L'**Isolation Forest** (Forêt d'isolement) est un algorithme d'apprentissage automatique non supervisé particulièrement performant pour détecter les valeurs aberrantes (outliers) dans les signaux temporels (température et humidité).

* **Principe Mathématique** : L'algorithme isole les observations en sélectionnant aléatoirement une caractéristique, puis en sélectionnant aléatoirement une valeur de division entre la valeur minimale et maximale de cette caractéristique. Le nombre de divisions nécessaires pour isoler un point correspond à la longueur du chemin entre la racine de l'arbre et le nœud terminal. Les anomalies se distinguant par des valeurs extrêmes ou inhabituelles, elles nécessitent beaucoup moins d'arborescences (chemins plus courts) pour être isolées.
* **Fonctionnement dans l'application** :
  * Le service FastAPI maintient en mémoire une file d'attente circulaire (`Deque`) d'une capacité maximale de **240 échantillons** par capteur (ce qui équivaut à un historique glissant d'environ 20 minutes de mesures continues).
  * **Warm-up logique** : Aucun calcul n'est effectué avant que la file ne contienne au moins **40 points**, afin de garantir une base de données statistiques suffisante pour entraîner le modèle.
  * Le modèle utilise une forêt de **100 estimateurs** (`n_estimators=100`) et définit une proportion de contamination stricte à **3%** (`contamination=0.03`).
  * Chaque nouvelle mesure est évaluée par rapport au modèle glissant : si l'Isolation Forest produit une prédiction de `-1`, la donnée est classifiée comme une anomalie (`temp_anomaly` ou `hum_anomaly`) et son score d'isolation est renvoyé.

```python
# Code conceptuel de détection numérique
X = np.array(history, dtype=np.float64).reshape(-1, 1)
model = IsolationForest(
    n_estimators=100,
    contamination=0.03,
    random_state=42,
)
model.fit(X)

x = np.array([[float(value)]], dtype=np.float64)
pred = model.predict(x)[0]  # -1 = anomalie, 1 = normal
score = float(model.score_samples(x)[0])
```

### 5.2 Détection de Sursauts (Burst Detection) sur le Capteur de Mouvement
Pour le capteur de présence PIR (donnée binaire 0 ou 1), une Forêt d'isolement n'est pas adaptée. À la place, le service implémente un détecteur de rafale d'événements temporels (Event Burst Heuristic) :

* **Heuristique** : Le système enregistre l'historique des horodatages précis où un mouvement a été détecté.
* **Comparaison statistique** :
  1. Il compte le nombre de mouvements dans les **10 dernières minutes** (`recent_count`).
  2. Il calcule la moyenne des mouvements sur une fenêtre historique de référence allant de **10 minutes à 2 heures dans le passé** (`baseline_rate`).
  3. Si la fréquence d'activité récente dépasse un seuil absolu (au moins 8 détections) **ET** qu'elle est au moins **4 fois supérieure** à la fréquence de référence (`recent_count >= baseline_rate * 4.0`), le système qualifie l'activité de sursaut anormal (`motion_burst`). Cela permet de repérer instantanément des anomalies mécaniques (ex. capteur défaillant produisant du bruit blanc) ou une intrusion physique.

---

## 🔄 Chapitre 6 : Moteur de Règles et Flux de Données Séquentiel

Le moteur de règles (Rule Engine), intégré au sein de l'API Node.js, sert de pont décisionnel entre la détection intelligente et l'actionnement physique.

### 6.1 Logique d'évaluation
Lorsqu'un message MQTT contenant une télémétrie est reçu par le serveur backend :
1. La valeur est poussée dans InfluxDB.
2. La valeur est envoyée en HTTP au microservice ML FastAPI pour évaluation.
3. Si FastAPI identifie une anomalie, l'API insère un événement dans la table `notification_events` de PostgreSQL et pousse l'alerte vers le tableau de bord (via WebSocket) et sur le téléphone portable de l'utilisateur (via Expo Push Notification).
4. Parallèlement, l'API charge depuis PostgreSQL toutes les règles (`Rules`) associées à cet appareil.
5. Si les critères d'une règle active sont remplis (ex: `type == "temp_threshold_alert"` et `valeur > 27°C`), l'API compose immédiatement un message MQTT de commande physique (`home/{deviceId}/red -> ON`) pour allumer le signal d'alarme de l'ESP32.

### 6.2 Diagramme de Séquence de Bout en Bout (Mermaid)

Le diagramme ci-dessous représente la chronologie exacte du traitement d'une mesure, de sa capture jusqu'au déclenchement des alarmes et alertes :

```mermaid
sequenceDiagram
    autonumber
    participant ESP32 as 📟 ESP32 Firmware
    participant HiveMQ as ☁️ Broker HiveMQ (MQTTS)
    participant API as 🟢 API Server (Node.js)
    participant ML as 🐍 ML Service (FastAPI)
    participant DB as 🐘 PostgreSQL / InfluxDB
    participant UI as 💻 Client Web / App Mobile

    Note over ESP32: Une mesure périodique ou un mouvement se produit
    ESP32->>HiveMQ: Publie télémétrie (ex: Température = 32.5°C) sur topic 'home/esp32-abc/temp'
    HiveMQ->>API: Transmet le message MQTT (Abonnement permanent)
    
    rect rgb(232, 245, 233)
        Note over API, ML: Analyse Comportementale Temps Réel
        API->>ML: "POST /analyze { deviceId: 'ESP32-ABC', metric: 'temp', value: 32.5 }"
        ML->>ML: Évaluation par l'algorithme Isolation Forest (Rolling History)
        ML-->>API: "Retourne le diagnostic : { anomaly: true, score: 0.96 }"
    end

    rect rgb(245, 245, 245)
        Note over API, DB: Persistance & Logique Métier
        API->>DB: Écrit la mesure (32.5°C) dans InfluxDB (Séries Temporelles)
        API->>DB: Écrit l'événement d'anomalie dans PostgreSQL (Table notification_events)
        API->>DB: Requête PostgreSQL pour récupérer les règles actives associées à 'ESP32-ABC'
        DB-->>API: Retourne les règles configurées par l'utilisateur
    end

    rect rgb(252, 228, 236)
        Note over API, UI: Notification des Interfaces Utilisateurs
        API->>UI: Événement WebSocket instantané (Mise à jour graphique + Alerte rouge)
        API->>UI: Notification Push Expo (Alerte sur le smartphone de l'utilisateur)
    end

    rect rgb(255, 243, 224)
        Note over API, ESP32: Boucle d'Actionnement Rétroactif
        Note over API: Moteur de règles valide la règle 'temp_threshold_alert' (32.5°C > 27.0°C)
        API->>HiveMQ: Publie commande ON sur le topic 'home/esp32-abc/red'
        HiveMQ->>ESP32: Transmet la commande (MQTTS)
        ESP32->>ESP32: Active le transistor GPIO 14 pour allumer la LED d'alarme Rouge
        ESP32->>HiveMQ: Confirme l'état physique sur le topic 'home/esp32-abc/red/status' -> "ON"
    end
```

---

## 🔒 Chapitre 7 : Modèle de Sécurité, Chiffrement et Transport

La sécurité de la plateforme a fait l'objet d'une modélisation rigoureuse à chaque interface de transfert de données :

### 7.1 Sécurité de la Couche Transport (Transit Security)
* **MQTT TLS (MQTTS)** : Les connexions directes de l'ESP32 au broker HiveMQ s'effectuent sur le port chiffré sécurisé **8883** à l'aide d'un certificat d'autorité de confiance racine (Root CA), empêchant toute attaque d'écoute clandestine ou d'interception de type homme du milieu (*Man-in-the-Middle*).
* **HTTPS et WSS** : Les échanges entre les applications clientes (Web et Mobile) et l'API centrale s'effectuent exclusivement via des connexions sécurisées HTTPS et des WebSockets sécurisés (WSS).

### 7.2 Sécurité de la Couche d'Accès (Access & Auth Security)
* **JSON Web Tokens (JWT)** : L'authentification des utilisateurs sur les applications clientes est sans état (Stateless) et s'effectue via des jetons cryptographiques JWT générés par le serveur lors de la connexion. Chaque requête API suivante requiert le jeton dans l'en-tête d'autorisation (`Authorization: Bearer <JWT_TOKEN>`).
* **Hachage bcrypt** : Les mots de passe des utilisateurs ne sont jamais stockés en clair. Ils sont soumis à un algorithme de dérivation de clé avec sel dynamique via la fonction de hachage cryptographique **bcrypt** avant persistance dans PostgreSQL.
* **Isolation et Contrôle d'Accès** : Les identifiants de connexion MQTT de l'ESP32 et les secrets d'authentification API sont configurés uniquement via des variables d'environnement (`.env`) exclues du code source, limitant le risque d'exposition fortuite.

---

## 🏁 Chapitre 8 : Conclusion et Perspectives d'Industrialisation

### 8.1 Bilan du Projet
La plateforme IoT Smart Home développée répond avec exactitude aux objectifs initiaux. Grâce à l'exploitation de protocoles légers et réactifs (MQTT) couplés à un stockage performant et adapté aux types de données (SQL relationnel d'une part, Time-Series d'autre part), le système parvient à collecter, traiter et afficher les informations environnementales avec une latence quasi nulle. L'intégration réussie de modèles d'apprentissage non supervisés (Isolation Forest) et d'heuristiques statistiques confère à la plateforme une autonomie et une intelligence indispensables dans une optique de maintenance préventive et de sécurité domotique moderne.

### 8.2 Perspectives d'Évolution
Pour envisager un déploiement industriel à grande échelle, plusieurs axes d'amélioration peuvent être étudiés :
1. **Edge AI / TinyML** : Déporter l'exécution de modèles de Machine Learning simplifiés directement sur l'ESP32 en utilisant des frameworks comme *TensorFlow Lite for Microcontrollers*. Cela permettrait de détecter les anomalies localement sans aucune connexion Internet active.
2. **Double Facteur d'Authentification (2FA)** : Renforcer la sécurité d'accès utilisateur en ajoutant une validation OTP (One-Time Password) sur le mobile.
3. **Optimisation InfluxDB (Retention Policies)** : Mettre en œuvre des politiques de rétention automatiques pour vider ou agréger les mesures vieilles de plus de six mois afin de maintenir l'espace de stockage stable à travers les années.
