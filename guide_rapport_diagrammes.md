# Guide Complet : Rédaction du Rapport Technique et Création des Diagrammes
## Projet : Plateforme IoT Smart Home Académique et Industrielle

Ce document vous guide pas à pas pour structurer un rapport de niveau ingénieur / académique et dessiner tous les diagrammes clés de votre projet Smart Home (ESP32, Node.js, React, Expo, ML FastAPI, InfluxDB, PostgreSQL, MQTT).

---

## 📅 Partie 1 : Structure Détaillée du Rapport (Plan de Rédaction)

Voici le plan type recommandé pour obtenir une note maximale lors d'une soumission académique ou d'une soutenance de projet :

### 📘 Page de Garde & Sommaire
* **Titre du projet** : Plateforme IoT Smart Home Multi-Services et Système d'Analyse Prédictive par Apprentissage Automatique.
* **Sous-titres** : Rapport technique de fin de projet / Rapport de projet d'intégration IoT.
* **Résumé (Abstract)** : Un résumé de 150-200 mots en français et en anglais décrivant le problème, l'architecture globale (5 couches) et les performances atteintes.

### ➡️ Chapitre 1 : Introduction et Contexte Technique
1. **Introduction & Objectifs** : Problématique de la domotique moderne (sécurité, scalabilité, latence, détection des anomalies en temps réel).
2. **Cahier des Charges** :
   * Collecter les données environnementales (température, humidité, présence).
   * Visualiser les métriques en temps réel sur tableau de bord web et mobile.
   * Réagir automatiquement en cas de dépassement de seuil ou détection de mouvement (alarme locale, notifications Push).
   * Détecter les anomalies comportementales des capteurs grâce au Machine Learning.
3. **État de l'Art** : Comparaison rapide entre les protocoles IoT (HTTP REST vs MQTT vs CoAP). Pourquoi MQTT est idéal pour ce projet (faible bande passante, publication/abonnement en temps réel).

### ➡️ Chapitre 2 : Architecture Système et Choix Technologiques
1. **Architecture Multi-couches de l'IoT** : Présentation du modèle à 5 couches (Physique, Message, Traitement/Stockage, Métier, Application).
2. **Justification des Technologies** :
   * **ESP32 + C++** : Microcontrôleur puissant, doté de modules WiFi et Bluetooth intégrés.
   * **MQTT (HiveMQ Cloud)** : Broker MQTT hébergé, assurant la sécurité TLS (port 8883) et la transmission asynchrone ultra-rapide.
   * **Node.js (Express + TypeScript)** : Serveur central asynchrone performant pour orchestrer l'authentification et les règles.
   * **PostgreSQL (Drizzle ORM)** : Base de données relationnelle pour gérer les utilisateurs, les appareils, les règles de déclenchement (Rules) et l'historique des alertes.
   * **InfluxDB** : Base de données orientée séries temporelles (Time-Series) optimisée pour stocker des millions de points de télémétrie sans dégradation de performance.
   * **FastAPI (Python) + Scikit-Learn** : Microservice léger pour héberger l'algorithme de détection d'anomalies (ex. Isolation Forest ou One-Class SVM).
   * **React (Vite) & Expo React Native** : Interfaces UI modernes et réactives.

### ➡️ Chapitre 3 : Modèle de Données & Base de Données
1. **Stockage Hybride Relational + Time-Series** : Expliquer pourquoi stocker la configuration dans PostgreSQL et les métriques de capteurs brutes dans InfluxDB.
2. **Schéma Relationnel (PostgreSQL)** : Présentation et description des tables.

### ➡️ Chapitre 4 : Implémentation Logicielle et Protocoles de Communication
1. **Le Protocole MQTT & Topic Contract** :
   * Structure des topics (`home/{deviceId}/temp`, `home/{deviceId}/led`, etc.).
   * Concept de payload léger (chaînes brutes ou JSON).
2. **Logique de l'ESP32** :
   * Connexion WiFi persistante avec mécanisme de reconconnexion automatique.
   * Boucle principale non-bloquante (`millis()` à la place de `delay()`).
   * Gestion des états forcés (ex: quand l'utilisateur éteint la LED manuellement, cela prend le pas sur l'automatisme temporairement).
3. **Service d'Automatisation (Rule Engine)** : Comment le backend écoute les messages MQTT, vérifie les règles enregistrées en BDD et publie des commandes de retour.

### ➡️ Chapitre 5 : Sécurité, Tests et Résultats
1. **Modèle de Sécurité** :
   * Chiffrement des données en transit : WiFi sécurisé, MQTT sur TLS (MQTTS).
   * Authentification Web & Mobile par JSON Web Tokens (JWT).
   * Hachage des mots de passe en base de données avec `bcrypt`.
2. **Détection d'Anomalies (Machine Learning)** : Comment le modèle isole les données anormales (ex: pics de température soudains ou pannes de capteurs).
3. **Résultats et Validation** : Captures d'écran de l'application mobile, du dashboard web, des logs de détection d'anomalies.

---

## 📊 Partie 2 : Les Diagrammes Clés à Dessiner (Modèles & Explications)

Pour obtenir un rapport complet, vous devez inclure **3 diagrammes indispensables**. Voici comment les concevoir (vous pouvez utiliser des outils comme **Lucidchart**, **Draw.io**, **Mermaid** ou **Figma**) :

### 1. Le Diagramme d'Architecture Globale (5 Couches)
Ce diagramme montre comment les blocs logiciels et matériels communiquent entre eux.

```
+---------------------------------------------------------------------------------+
|                              COUCHE APPLICATION                                 |
|   +----------------------------------+     +--------------------------------+   |
|   |    Dashboard Web (React+Vite)    |     |    App Mobile (Expo React)     |   |
|   +----------------------------------+     +--------------------------------+   |
+---------------------------------------|-----------------------------------------+
                                        | HTTP / REST (JWT)
                                        v
+---------------------------------------------------------------------------------+
|                         COUCHE LOGIQUE / TRAITEMENT                             |
|   +----------------------------------+     +--------------------------------+   |
|   |       Serveur API Node.js        |<--->|   Service ML (FastAPI/Python)  |   |
|   +----------------------------------+     +--------------------------------+   |
+-------------------|-------------------|-----------------------------------------+
                    | SQL (Drizzle)     | Télémétrie
                    v                   v
+---------------------------------------------------------------------------------+
|                               COUCHE STOCKAGE                                   |
|   +----------------------------------+     +--------------------------------+   |
|   |     PostgreSQL (Configuration)   |     |   InfluxDB (Séries Temporelles)|   |
|   +----------------------------------+     +--------------------------------+   |
+---------------------------------------------------------------------------------+
                                        ^
                                        | Abonnements / Publications MQTT
+---------------------------------------------------------------------------------+
|                             COUCHE PROTOCOLE / MESSAGERIE                       |
|                      Broker HiveMQ Cloud (MQTT over TLS / MQTTS)                |
+---------------------------------------------------------------------------------+
                                        ^
                                        | Publie Télémétrie & Écoute Commandes
+---------------------------------------------------------------------------------+
|                               COUCHE PHYSIQUE (IoT)                             |
|                   Microcontrôleur ESP32 + Capteurs & Actionneurs                |
|       [Capteur DHT11]     [Capteur PIR]     [LED Rouge/Bleue]     [Buzzer]      |
+---------------------------------------------------------------------------------+
```

---

### 2. Le Diagramme de Base de Données (MCD / Schéma ERD)
Ce schéma représente les tables SQL stockées dans PostgreSQL et leurs relations (1-to-N, N-to-M).

```
   +-------------------+              +-------------------+
   |       USERS       |              |      DEVICES      |
   +-------------------+              +-------------------+
   | id (PK)           | 1          N | id (PK)           |
   | email (Unique)    |--------------| name              |
   | password (Hash)   |              | type (esp32, etc.)|
   | createdAt         |              | userId (FK)       |
   +-------------------+              | status (Online/..) |
                                      +-------------------+
                                        | 1               | 1
                                        |                 |
                                        | N               | N
                              +-------------------+     +-------------------+
                              |       RULES       |     |   NOTIFICATIONS   |
                              +-------------------+     +-------------------+
                              | id (PK)           |     | id (PK)           |
                              | deviceId (FK)     |     | deviceId (FK)     |
                              | metric (temp,etc) |     | title             |
                              | condition (> / <) |     | message           |
                              | threshold (valeur)|     | read (Boolean)    |
                              | action (buzzer..) |     | createdAt         |
                              | enabled (Boolean) |     +-------------------+
                              +-------------------+
```

*Note : Les données temporelles de télémétrie brutes ne sont pas dans Postgres mais dans InfluxDB avec la structure : `(time, deviceId, temperature, humidity, motion_detected)`.*

---

### 3. Le Diagramme de Flux de Données (Diagramme de Séquence)
Il montre le cycle de vie d'une donnée, depuis sa capture physique jusqu'à sa détection d'anomalie et sa notification.

```
[ ESP32 ]             [ HiveMQ ]            [ API Server ]          [ FastAPI ML ]       [ Web/Mobile UI ]
    |                     |                       |                       |                      |
    |-- Publie Temp (32°C)->                      |                       |                      |
    |   home/esp32/temp   |                       |                       |                      |
    |                     |--- Transmet Temp ---->|                       |                      |
    |                     |                       |-- POST /analyze ----->|                      |
    |                     |                       |   (valeur=32°C)       |                      |
    |                     |                       |                       |                      |
    |                     |                       |<-- Rend verdict ------|                      |
    |                     |                       |    {anomaly: true,    |                      |
    |                     |                       |     score: 0.95}      |                      |
    |                     |                       |                       |                      |
    |                     |                       |-- Enregistre Alerte BDD -------------------->| Mise à jour
    |                     |                       |                                              | temps réel
    |                     |                       |-- Analyse les Règles (Rule Engine)           | (Socket/API)
    |                     |                       |   (Déclenchement du Buzzer configuré)        |
    |                     |<-- Publie CMD BUZZER -|                                              |
    |                     |    home/esp32/buzzer  |                                              |
    |<-- Commande ON -----|                       |                                              |
    |                     |                       |                                              |
(Active Buzzer 100ms)     |                       |                                              |
```

---

## 🛠️ Partie 3 : Liste des Choses à Faire (TODO) pour Finaliser votre Projet

Pour être prêt à 100% pour la rédaction et la démo :

1. **[ ] Valider le Matériel (ESP32)** :
   * Câbler le DHT11, le PIR, les LED et le Buzzer.
   * Renseigner les identifiants WiFi (`WIFI_SSID` / `WIFI_PASS`) et MQTT dans le fichier `esp32-home.ino`.
   * Téléverser le code et vérifier les messages de debug dans le Moniteur Série Arduino (vitesse 115200 baud).

2. **[ ] Lancer et Connecter les Services** :
   * Lancer PostgreSQL et appliquer les migrations Drizzle.
   * Lancer InfluxDB et configurer le bucket `sensors`.
   * Démarrer le serveur API (`pnpm run dev:api`) et le service ML FastAPI (`pnpm run dev:ml`).
   * Démarrer le tableau de bord web React (`pnpm run dev:web`).

3. **[ ] Tester la Sécurité et les Flux** :
   * Créer un compte utilisateur sur le dashboard, s'authentifier.
   * Vérifier que la télémétrie de l'ESP32 s'affiche en temps réel sur les graphiques.
   * Générer une anomalie artificielle (par exemple en soufflant de l'air chaud sur le DHT11 ou en simulant une valeur extrême) pour valider la détection ML.

4. **[ ] Rédiger et Assembler** :
   * Copier le plan proposé en **Partie 1** dans votre traitement de texte (Word, LaTeX, Google Docs).
   * Intégrer les diagrammes dessinés en **Partie 2**.
   * Insérer des captures d'écran des interfaces (Dashboard Web et Mobile) pour prouver le bon fonctionnement de l'application.
