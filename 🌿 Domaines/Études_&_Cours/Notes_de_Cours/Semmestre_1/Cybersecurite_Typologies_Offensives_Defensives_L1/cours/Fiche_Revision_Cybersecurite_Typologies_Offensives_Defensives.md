---
type: fiche-revision
created: 2026-12-18
matiere: "Cybersécurité — Typologies Offensives/Défensives L1"
chapitre: "Synthèse Complète — Approches Offensives, Défensives & Complémentarité (1INF2121)"
enseignant: "ESSOTINA Gédéon L. (CEO SECURENET)"
tags:
  - etudes
  - fiche-revision
  - cybersecurite
  - offensive
  - defensive
  - pentest
  - soc
  - siem
  - nist-csf
  - active-recall
parent: "[[MOC_Etudes_&_Cours]]"
---

# 🧠 Fiche de Révision — Cybersécurité : Typologies Offensives & Défensives (1INF2121)

> ↖ [[MOC_Etudes_&_Cours|Études & Cours]] • 🛡️ [[Rapport_Pentest_Metasploitable2|TP Pentest Metasploitable 2]]

> [!info] Cadrage du Support (`1INF2121`)
> - **Niveau :** Master 1 (M1) – IT • **Semestre :** 1 • **Code matière :** `1INF2121`
> - **Auteur du support PDF :** ESSOTINA Gédéon L. (CEO de la société SECURENET)
> - **Support :** `Cybersécurité Typologies OffensivesDéfensives L1.pdf` (56 slides)
> - **Découpage du cours :** Introduction générale • Partie I — Fondements (Ch. 1) • Partie II — Cybersécurité offensive (Ch. 2–3) • Cybersécurité défensive (Ch. 4) • Partie V — Comparaison & complémentarité (Ch. 5) • Partie VIII — Travaux pratiques (TP 1–5) & Exercice 1.
> - **Note sur la couverture du PDF :** en raison d'une numérotation condensée du diaporama, **deux notions demandées à l'Exercice 1 final** (*NIST CSF 2.0* et *piratage éthique*) ne disposent pas de slide dédiée dans le support ; elles sont consolidées en **Section 5** pour couvrir intégralement l'examen.

---

## 🛡️ 1. Introduction & Fondements de la Cybersécurité (Partie I — Ch. 1)

### Menaces numériques & double approche complémentaire
La transformation numérique accroît la dépendance aux systèmes, réseaux, applications et infrastructures numériques, exposant les organisations à **7 menaces principales** :
1. Intrusions informatiques.
2. Vol et fuite de données.
3. Logiciels malveillants.
4. Attaques par déni de service.
5. Usurpation d'identité.
6. Espionnage informatique.
7. Attaques contre les infrastructures critiques.

Face à ces menaces, la sécurité informatique moderne repose sur deux piliers complémentaires :
- **Cybersécurité offensive :** adopter une démarche contrôlée de **simulation d'attaque** pour identifier les vulnérabilités et évaluer le niveau de résistance d'un système.
- **Cybersécurité défensive :** **protéger** les systèmes, **détecter** les activités malveillantes, **répondre** aux incidents et **assurer la continuité** des services.

### Définition, Triade CIA & Propriétés étendues
La **cybersécurité** désigne l'ensemble des **politiques, technologies, procédures et pratiques** destinées à protéger les systèmes informatiques, réseaux, applications et données contre les menaces numériques.

| Propriété | Signification | Exemple pratique du cours (Banque) |
| :--- | :--- | :--- |
| **Confidentialité (`C`)** | Seules les personnes autorisées peuvent accéder aux informations | Empêcher un client d'accéder au compte d'un autre client |
| **Intégrité (`I`)** | Les informations ne doivent pas être modifiées de manière non autorisée | Garantir que le solde d'un compte ne peut pas être modifié frauduleusement |
| **Disponibilité (`A`)** | Les systèmes et données restent accessibles aux utilisateurs autorisés | Garantir aux clients l'accès continu aux services bancaires |
| **Authenticité** | Garantie de l'identité réelle d'un utilisateur ou d'un système | Vérifier qu'un utilisateur ou serveur est bien celui qu'il prétend être |
| **Traçabilité** | Capacité à retrouver les actions effectuées | Journaliser les opérations pour reconstituer une séquence d'événements |
| **Non-répudiation** | Impossibilité pour un acteur de nier une action réalisée, **lorsque les mécanismes de preuve sont fiables** | Prouver qu'un virement ou une signature émane bien de l'auteur |
| **Résilience** | Capacité d'un système à continuer de fonctionner ou à se rétablir après un incident | Maintenir un service dégradé puis restaurer le nominal après attaque |

### Concepts fondamentaux du risque

```mermaid
flowchart LR
    M["Menace (Acteur ou événement)"] --> E["Exploit / Attaque"]
    V["Vulnérabilité (Faiblesse exploitable)"] --> E
    E --> I["Incident (Risque réalisé)"]
    CM["Contre-mesure (Dispositif de protection)"] -. "Réduit le risque" .-> V
```

| Concept | Définition du cours |
| :--- | :--- |
| **Menace** | Événement ou acteur susceptible de causer un dommage |
| **Vulnérabilité** | Faiblesse exploitable d'un système |
| **Risque** | Possibilité qu'une menace exploite une vulnérabilité et provoque un dommage |
| **Attaque** | Action visant à compromettre un système |
| **Exploit** | Procédé permettant d'exploiter une vulnérabilité |
| **Contre-mesure** | Dispositif destiné à réduire un risque |
| **Incident** | Événement compromettant ou menaçant la sécurité |

- **Exemple du cours :** un serveur utilisant un logiciel obsolète présente une **vulnérabilité** ; un cybercriminel représente une **menace** ; s'il exploite cette faiblesse, il provoque une compromission — **le risque devient alors réalité**.

---

## ⚔️ 2. Typologie de la Cybersécurité Offensive (Partie II — Ch. 2 & 3)

### Définition, finalité & acteurs
La cybersécurité offensive est une **approche contrôlée et autorisée de simulation d'attaques** visant à identifier les faiblesses d'un système d'information avant qu'elles ne soient exploitées par des acteurs malveillants. **Son objectif n'est pas de détruire les systèmes, mais de mesurer leur niveau de sécurité.**

- **5 profils de professionnels autorisés cités :** *Pentesters*, *Auditeurs en sécurité informatique*, *Consultants en cybersécurité offensive*, *Red Teamers*, *Chercheurs en sécurité informatique*.

### Les 5 catégories de cybersécurité offensive

| Catégorie | Définition & finalité |
| :--- | :--- |
| **1. Penetration Testing (Test d'intrusion)** | Simulation encadrée d'une attaque pour identifier les vulnérabilités d'un système |
| **2. Red Team** | Simulation d'un adversaire réaliste pour évaluer la capacité globale d'une organisation à **résister et détecter** une attaque |
| **3. Bug Bounty** | Programme récompensant les chercheurs qui découvrent et signalent des vulnérabilités conformément aux règles définies |
| **4. Audit de sécurité technique** | Évaluation de la configuration, du code, des architectures et des mécanismes de sécurité |
| **5. Ingénierie sociale** | Évaluation contrôlée de la résistance humaine face aux manipulations et tentatives de fraude |

### Typologie des tests d'intrusion selon l'information disponible

| Critère | Boîte noire (*Black Box*) | Boîte blanche (*White Box*) | Boîte grise (*Grey Box*) |
| :--- | :--- | :--- | :--- |
| **Informations** | Faibles (très peu d'infos initiales) | Complètes (architecture réseau, code source, comptes de test, doc technique, configurations) | Partielles (ex. compte utilisateur standard + doc limitée) |
| **Réalisme externe** | Élevé | Variable | Moyen |
| **Profondeur d'analyse** | Variable | Élevée | Élevée |
| **Coût potentiel** | Variable | Variable | Variable |
| **Objectif / Exemple** | Évaluer l'exposition externe, les infos publiques et la résistance face à un acteur externe *(ex. portail web sans connaître l'architecture interne)* | Réaliser une analyse approfondie et exhaustive de la sécurité interne | Approche intermédiaire réaliste combinant vue utilisateur et contexte technique limité |

### Les 7 phases d'un test d'intrusion

```mermaid
flowchart LR
    P1["1. Cadrage et autorisation"] --> P2["2. Reconnaissance"]
    P2 --> P3["3. Identification des vulnérabilités"]
    P3 --> P4["4. Validation contrôlée"]
    P4 --> P5["5. Analyse des impacts"]
    P5 --> P6["6. Rapport et recommandations"]
    P6 --> P7["7. Contre-audit"]
```

1. **Cadrage et autorisation :** périmètre, objectifs, systèmes concernés et limites d'intervention.
2. **Reconnaissance :** collecte des informations publiques et documentaires sur l'environnement autorisé.
3. **Identification des vulnérabilités :** analyse des configurations, services, applications et dépendances.
4. **Validation contrôlée :** vérification de l'existence et de l'impact des faiblesses **sans dégrader les systèmes**.
5. **Analyse des impacts :** évaluation des conséquences possibles sur la triade **CIA** (Confidentialité, Intégrité, Disponibilité).
6. **Rapport et recommandations :** présentation des résultats, preuves, niveaux de criticité et mesures correctives.
7. **Contre-audit :** vérification de la correction effective des vulnérabilités identifiées.

### Les 10 familles de vulnérabilités étudiées (Référentiel OWASP)
1. Faiblesses d'authentification.
2. Mauvaise gestion des sessions.
3. Contrôles d'accès insuffisants.
4. Injections SQL.
5. *Cross-Site Scripting* (`XSS`).
6. Mauvaise configuration des serveurs.
7. Composants logiciels obsolètes.
8. Défauts de chiffrement.
9. Mauvaise gestion des secrets.
10. Vulnérabilités des API.

---

## 🏰 3. Cybersécurité Défensive : Disciplines, Mécanismes & Outils (Ch. 4)

### Définition & 7 objectifs
La **cybersécurité défensive** désigne l'ensemble des stratégies, dispositifs et mécanismes permettant de **prévenir, détecter, analyser et limiter** les cyberattaques contre les menaces **internes et externes**.

- **7 objectifs :** empêcher les accès non autorisés • protéger les données sensibles • surveiller les activités du réseau • détecter les comportements suspects • réduire les conséquences des incidents • assurer la continuité des services • restaurer les systèmes après une attaque.

### Les 6 disciplines défensives

| Discipline | Rôle opérationnel |
| :--- | :--- |
| **1. SOC (*Security Operations Center*)** | Centre opérationnel de sécurité chargé de surveiller les infrastructures et de gérer les alertes |
| **2. SIEM** | Système de collecte, centralisation et corrélation des journaux pour détecter les événements suspects |
| **3. Firewall (Pare-feu)** | Dispositif de filtrage des communications réseau entrantes et sortantes selon des règles de sécurité |
| **4. IDS & IPS** | **IDS** (*Detection*) : détecte les activités suspectes • **IPS** (*Prevention*) : peut également **bloquer automatiquement** certains trafics malveillants |
| **5. EDR** | Surveille les postes de travail et serveurs pour identifier et analyser les comportements malveillants |
| **6. Incident Response** | Ensemble des procédures utilisées pour gérer les incidents de sécurité |

### Les 5 mécanismes de défense détaillés

- **A. Pare-feu (*Firewall*) — 4 types :**
  1. Pare-feu à **filtrage de paquets**.
  2. Pare-feu à **inspection avec état (*Stateful*)**.
  3. **Pare-feu applicatif**.
  4. **Next Generation Firewall (`NGFW`)**.
- **B. Antivirus et antimalware :** détectent, bloquent ou suppriment certains logiciels malveillants.
- **C. Systèmes IDS / IPS :** distinction clé entre détection passive (`IDS`) et blocage actif automatique (`IPS`).
- **D. Chiffrement :** transforme les informations en données illisibles sans la clé appropriée.

| Type de chiffrement | Principe | Exemples du cours |
| :--- | :--- | :--- |
| **Symétrique** | Même clé pour chiffrer et déchiffrer | `AES` |
| **Asymétrique** | Paire de clés publique et privée | `RSA`, cryptographie à courbes elliptiques (`ECC`) |

> [!note] Mention expresse du professeur (`NB` — Slide 34)
> Prévoir des méthodes plus avancées face aux futurs ordinateurs quantiques et à l'IA : la **cryptographie post-quantique (`PQC`)**.

- **E. Authentification multifacteur (`MFA`) — 3 facteurs :**
  1. **Ce que l'utilisateur connaît :** mot de passe.
  2. **Ce que l'utilisateur possède :** téléphone ou clé de sécurité.
  3. **Ce que l'utilisateur est :** caractéristique biométrique.

### Les 8 outils défensifs & lecture des consoles du cours (Slides 37–38)

| Outil                  | Utilité selon le cours                     |
| :--------------------- | :----------------------------------------- |
| **Wazuh**              | Supervision et détection des menaces       |
| **Splunk**             | Analyse et corrélation des événements      |
| **Security Onion**     | Surveillance et analyse de sécurité réseau |
| **Suricata**           | Détection et prévention des intrusions     |
| **Snort**              | IDS/IPS réseau                             |
| **Zeek**               | Analyse des activités réseau               |
| **Microsoft Defender** | Protection des postes et serveurs          |
| **ELK Stack**          | Centralisation et analyse des journaux     |

- **Illustrations pratiques (slides 37–38) :**
  - **Console Wazuh (*Security events*, slide 37) :** suivi par agents multi-OS (`Windows`, `Debian`, `Amazon`, `RHEL7`, `macOS`), compteurs d'alertes (ex. `Level 12 or above alerts`, `Authentication failure/success`), et **classification MITRE ATT&CK** (*Credential Access*, *Defense Evasion*, *Execution*, *Initial Access*, *Privilege Escalation*) avec identifiants de technique (`T1110`, `T1190`, `T1218`) et `rule.level`.
  - **Console Splunk (*Security Posture*, slide 38) :** tableau de bord par domaines (*Access*, *Endpoint*, *Network*, *Identity*, *Audit*, *Threat*, *UBA Notables*), répartition par urgence (`critical`, `high`, `medium`, `low`) et corrélation par source (`Top Notable Events` / `Top Notable Event Sources`).

---

## 🤝 4. Complémentarité Offensive / Défensive & Teams (Partie V — Ch. 5)

### Tableau comparatif Offensive vs Défensive

| Critère | Cybersécurité Offensive | Cybersécurité Défensive |
| :--- | :--- | :--- |
| **Objectif** | Identifier les faiblesses | Protéger les systèmes |
| **Approche** | Simulation d'attaque | Prévention et surveillance |
| **Acteurs** | Pentesters, Red Team | SOC, Blue Team |
| **Activités** | Pentest, audit, Red Team | Détection, réponse, protection |
| **Résultat** | Rapport de vulnérabilités | Réduction des risques |
| **Orientation** | Proactive | Préventive et réactive |

### Red Team, Blue Team & Cycle Purple Team

```mermaid
flowchart LR
    R["1. Red Team (Simulation autorisée d'adversaire)"] --> B["2. Blue Team (Observation des événements)"]
    B --> P1["3. Purple Team (Analyse collaborative des résultats)"]
    P1 --> P2["4. Identification des faiblesses de détection"]
    P2 --> P3["5. Amélioration des règles et procédures"]
    P3 -. "Nouveau cycle de validation" .-> R
```

- **Red Team :** simule les comportements d'un adversaire dans un cadre autorisé pour évaluer les défenses.
- **Blue Team :** défend les infrastructures, surveille les événements et répond aux incidents.
- **Purple Team :** démarche collaborative entre Red Team et Blue Team qui partage les résultats des simulations offensives avec les équipes défensives pour améliorer concrètement la détection et la réponse.

### Cas pratique du cours : sécurisation d'une entreprise
Pour une entreprise dotée d'**un serveur Web, d'un serveur de base de données, d'un réseau local, de postes utilisateurs et d'un système de messagerie** :
- **Intervention offensive :** audit des configurations • recherche de vulnérabilités • évaluation des contrôles d'accès • vérification de la sécurité des applications.
- **Intervention défensive :** installation de pare-feu • mise en place d'un IDS/IPS • surveillance des journaux • déploiement d'un antivirus • sauvegarde régulière des données • mise en œuvre du MFA.

---

## 📌 5. Compléments d'Examen Ciblés (Exigés par l'Exercice 1)

> [!important] Hors slides détaillées mais exigés à l'Exercice 1 (Slide 55)
> Les deux notions ci-dessous figurent explicitement dans les 10 questions de compréhension officielles du cours sans avoir de diapositive de cours détaillée dans le PDF.

### Les 6 fonctions du NIST CSF 2.0 (février 2024)
La version **2.0** du *NIST Cybersecurity Framework* ajoute la fonction transversale **Govern (Gouverner)** aux 5 fonctions historiques de la v1.1 :

```mermaid
flowchart TD
    G["GOVERN (Gouverner) — Stratégie, rôles, politique & gestion du risque"] --> ID["IDENTIFY (Identifier)"]
    G --> PR["PROTECT (Protéger)"]
    G --> DE["DETECT (Détecter)"]
    G --> RS["RESPOND (Répondre)"]
    G --> RC["RECOVER (Restaurer / Récupérer)"]
    ID --> PR --> DE --> RS --> RC
```

| Fonction NIST CSF 2.0 | Traduction | Rôle clé |
| :--- | :--- | :--- |
| **1. Govern** *(nouveauté v2.0)* | Gouverner | Définir et piloter la stratégie, les rôles, les responsabilités, les politiques et le suivi des risques cybersécurité |
| **2. Identify** | Identifier | Cartographier les actifs, données, systèmes, risques et vulnérabilités de l'organisation |
| **3. Protect** | Protéger | Mettre en place les contrôles préventifs (accès, MFA, chiffrement, pare-feu, sensibilisation) |
| **4. Detect** | Détecter | Surveiller en continu (SOC, SIEM, IDS, EDR) pour repérer rapidement les anomalies et incidents |
| **5. Respond** | Répondre | Contenir l'incident, analyser l'impact, communiquer et coordonner la réponse |
| **6. Recover** | Restaurer | Rétablir les systèmes, services et données affectés et capitaliser les leçons apprises |

### Le piratage éthique (*Ethical Hacking*)
- **Définition :** pratique **légale et explicitement autorisée** consistant à utiliser les mêmes techniques, outils et états d'esprit qu'un attaquant afin d'identifier les vulnérabilités d'un système, d'en prouver l'impact et d'aider à les corriger avant toute exploitation malveillante, dans le respect strict d'un périmètre contractuel et de l'intégrité des données.
- **Repère de typologie :** *White Hat* (pirate éthique autorisé, démarche défensive/préventive) vs *Grey Hat* (agit parfois sans autorisation préalable, posture ambiguë) vs *Black Hat* (cybercriminel à intention malveillante ou lucrative illicite).

---

## 🛠️ 6. Synthèse des 5 Travaux Pratiques (Partie VIII) & Ancrage Lab

Règle impérative du cours : les TP doivent être menés **exclusivement** sur des machines virtuelles, plateformes pédagogiques ou infrastructures **autorisées**.

| TP | Thème & Objectif | Outils du cours | Travail demandé |
| :--- | :--- | :--- | :--- |
| **TP 1** | Découverte et analyse d'un réseau | `Kali Linux`, `Nmap`, `Wireshark`, VMs de lab | Architecture lab, équipements autorisés, services réseau, analyse Wireshark, rapport |
| **TP 2** | Analyse sécurité d'une application Web | `OWASP ZAP`, `Burp Suite`, `OWASP Juice Shop` | Présentation appli, authentification, contrôles d'accès, mauvaises configs, correctifs |
| **TP 3** | Mise en place d'un système de détection | `Wazuh`, `Ubuntu Server`, `Windows`, VMs | Installer serveur Wazuh, connecter Linux + Windows, collecter logs, observer/interpréter alertes, rapport |
| **TP 4** | Analyse du trafic réseau | `Wireshark` | Étudier `TCP`, `UDP`, `DNS`, `HTTP`, `TLS` ; repérer anomalies et erreurs ; mesures de protection |
| **TP 5** | Simulation Red Team / Blue Team | Groupes 1 (Red), 2 (Blue), 3 (Purple) | Simulation contrôlée, surveillance/détection, analyse commune et rapport d'évaluation |

- **Livrables de lab déjà produits dans le vault :** [[Rapport_Pentest_Metasploitable2]], [[Rapport_Audit_Vulnerabilites_Metasploitable2]], [[Rapport_Exploitation_Vulnerabilites_Metasploitable2]], [[Fiche_Presentation_Pentest_Metasploitable2]].

---

## ⚠️ 7. Pièges Classiques d'Examen

> [!warning] Les 8 confusions à éviter absolument
> 1. **Menace vs Vulnérabilité vs Risque vs Exploit :** la *menace* est l'acteur/événement potentiel ; la *vulnérabilité* est la faiblesse du système ; l'*exploit* est le procédé technique d'exploitation ; le *risque* est la possibilité de dommage quand la menace rencontre la vulnérabilité.
> 2. **IDS vs IPS :** l'`IDS` (*Detection*) alerte et observe passivement ; l'`IPS` (*Prevention*) peut **bloquer automatiquement** le trafic malveillant en coupure.
> 3. **Pentest vs Red Team :** le pentest cherche à identifier largement les failles dans un périmètre donné ; la Red Team simule un adversaire réaliste pour tester aussi la capacité globale de **détection et de réponse** de l'organisation.
> 4. **Boîte noire / blanche / grise :** ne pas inverser *réalisme externe* (maximum en boîte noire) et *profondeur d'analyse* (maximum en boîte blanche et grise).
> 5. **Symétrique vs Asymétrique & PQC :** `AES` = symétrique (1 clé partagée) ; `RSA` / `ECC` = asymétrique (clé publique + clé privée). Penser à citer la **cryptographie post-quantique (`PQC`)** demandée par le `NB` du cours.
> 6. **NIST CSF 1.1 vs NIST CSF 2.0 :** la version **2.0** comporte **6 fonctions** (ne surtout pas oublier **Govern / Gouverner**).
> 7. **Authenticité vs Traçabilité vs Non-répudiation :** *authenticité* = vérifier l'identité réelle ; *traçabilité* = retrouver les actions (logs) ; *non-répudiation* = empêcher de nier une action grâce à des preuves fiables.
> 8. **SOC vs SIEM vs EDR :** le `SOC` est le centre opérationnel (équipe, processus, outils) ; le `SIEM` collecte et corrèle les journaux ; l'`EDR` surveille spécifiquement les postes de travail et serveurs.

---

## 🧠 8. Active Recall — Exercice 1 du Cours & Questions Bonus

### Les 10 questions officielles de l'Exercice 1 (Slide 55)

- [ ] **Q1 *(Exercice 1)* : Définir la cybersécurité.**
  - *Réponse flash :* Ensemble des politiques, technologies, procédures et pratiques destinées à protéger les systèmes informatiques, réseaux, applications et données contre les menaces numériques (en garantissant notamment la triade CIA).
- [ ] **Q2 *(Exercice 1)* : Expliquer les trois piliers du modèle CIA.**
  - *Réponse flash :* **Confidentialité** (accès réservé aux personnes autorisées), **Intégrité** (aucune modification non autorisée), **Disponibilité** (accès maintenu aux systèmes et données pour les utilisateurs autorisés).
- [ ] **Q3 *(Exercice 1)* : Quelle est la différence entre une menace et une vulnérabilité ?**
  - *Réponse flash :* La **menace** est un événement ou acteur susceptible de causer un dommage (ex. cybercriminel), tandis que la **vulnérabilité** est une faiblesse exploitable interne au système (ex. logiciel obsolète).
- [ ] **Q4 *(Exercice 1)* : Définir le piratage éthique.**
  - *Réponse flash :* Démarche légale et autorisée consistant à simuler des attaques dans un cadre contractuel strict pour identifier et corriger les vulnérabilités d'un système avant qu'elles ne soient exploitées malveillamment, sans nuire aux systèmes.
- [ ] **Q5 *(Exercice 1)* : Expliquer le fonctionnement général d'un test d'intrusion.**
  - *Réponse flash :* Simulation encadrée et autorisée (Black, White ou Grey Box) se déroulant en 7 phases : cadrage/autorisation → reconnaissance → identification des vulnérabilités → validation contrôlée sans dégradation → analyse des impacts CIA → rapport et recommandations → contre-audit.
- [ ] **Q6 *(Exercice 1)* : Quelle est la différence entre Red Team et Blue Team ?**
  - *Réponse flash :* La **Red Team** simule les comportements d'un adversaire dans un cadre autorisé pour tester les défenses et la détection ; la **Blue Team** défend les infrastructures, surveille les événements et répond aux incidents *(leur collaboration forme la **Purple Team**)*.
- [ ] **Q7 *(Exercice 1)* : Définir un SIEM.**
  - *Réponse flash :* Système de collecte, de centralisation et de corrélation des journaux (logs) provenant de l'infrastructure afin de détecter des événements et comportements suspects (ex. `Splunk`, `Wazuh`, `ELK Stack`).
- [ ] **Q8 *(Exercice 1)* : Quelle est la différence entre IDS et IPS ?**
  - *Réponse flash :* L'**IDS** (*Intrusion Detection System*) détecte et signale les activités suspectes ; l'**IPS** (*Intrusion Prevention System*) peut en plus **bloquer automatiquement** certains trafics malveillants.
- [ ] **Q9 *(Exercice 1)* : Expliquer les objectifs d'un pare-feu.**
  - *Réponse flash :* Contrôler et filtrer les communications réseau **entrantes et sortantes** selon des règles de sécurité définies afin d'empêcher les accès non autorisés et protéger le réseau interne (filtrage de paquets, Stateful, applicatif, NGFW).
- [ ] **Q10 *(Exercice 1)* : Présenter les six fonctions du NIST CSF 2.0.**
  - *Réponse flash :* **1. Govern** (Gouverner — stratégie, rôles et risques, nouveauté v2.0), **2. Identify** (Identifier), **3. Protect** (Protéger), **4. Detect** (Détecter), **5. Respond** (Répondre), **6. Recover** (Restaurer).

### Questions bonus d'ancrage

- [ ] **Q11 *(Bonus)* : Citer les 5 catégories de cybersécurité offensive du cours.**
  - *Réponse flash :* Penetration Testing (test d'intrusion), Red Team, Bug Bounty, Audit de sécurité technique, Ingénierie sociale.
- [ ] **Q12 *(Bonus)* : Quels sont les 3 facteurs du MFA et les 2 grandes catégories de chiffrement (avec exemples + alerte du cours) ?**
  - *Réponse flash :* MFA : ce que l'on **connaît** (mot de passe), ce que l'on **possède** (téléphone/clé), ce que l'on **est** (biométrie). Chiffrement : **symétrique** (1 clé, ex. `AES`) et **asymétrique** (clé publique/privée, ex. `RSA`, courbes elliptiques), avec anticipation de la **PQC** (cryptographie post-quantique) face aux futurs ordinateurs quantiques et à l'IA.
- [ ] **Q13 *(Bonus)* : Décrire en 5 étapes l'exemple de boucle Purple Team du cours.**
  - *Réponse flash :* (1) Red Team réalise une simulation autorisée → (2) Blue Team observe les événements → (3) Les deux équipes analysent les résultats → (4) Elles identifient les faiblesses de détection → (5) Elles améliorent les règles et procédures de sécurité.
- [ ] **Q14 *(Bonus)* : Citer au moins 6 des 10 familles de vulnérabilités OWASP listées dans le cours.**
  - *Réponse flash :* Faiblesses d'authentification, mauvaise gestion des sessions, contrôles d'accès insuffisants, injections SQL, XSS, mauvaise configuration des serveurs, composants logiciels obsolètes, défauts de chiffrement, mauvaise gestion des secrets, vulnérabilités des API.
