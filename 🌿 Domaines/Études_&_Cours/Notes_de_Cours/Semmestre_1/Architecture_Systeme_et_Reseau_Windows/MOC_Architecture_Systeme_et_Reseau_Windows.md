---
type: moc
created: 2026-11-23
matiere: "Architecture Système et Réseau Windows"
niveau: "Master 1 - IT"
enseignant: "M. Elom Marney-MENSAH (Ascencia Keyce Lomé)"
tags:
  - moc
  - etudes
  - cours
  - windows-server
  - reseau
  - active-directory
  - virtualisation
parent: "[[MOC_Etudes_&_Cours]]"
---

# 🖥️ Architecture Système et Réseau Windows (Master 1 – IT)

> ↖ [[MOC_Etudes_&_Cours|Retour au MOC Études & Cours]] • [[Centre_de_control|Centre de Contrôle]]
> **Enseignant :** M. Elom Marney-MENSAH (RSSI / Chef Projets en Digitalisation d'entreprise) • **Volume horaire :** 20 h
> **Structure :** `cours/` • `exercices/` • `tp/` • `media/`

Espace de synthèse, de prise de notes et de mise en pratique du module **Architecture Système et Réseau Windows** (virtualisation VMware, adressage IP/sous-réseaux, services d'infrastructure Windows Server, DNS, Active Directory et administration système).

---

## 🧭 Navigation & Structure du Module

### 🖼️ 0. Captures & Supports de Séance (`media/` & `pdf/`)
- 📸 [[Tableau_Seance1_Cadrage_&_Lab.jpg|Photo Tableau Séance 1 — Syllabus, Cadrage du Lab & Plan d'Adressage]]
- 📄 [[Syllabus_Cours_Architecture_Systemes_Réseaux_Windows_M1IT.pdf|Syllabus officiel du module (20 h)]]
- 📄 [[Chapitre1_Architecture_Systemes_Rseaux_Windows.pdf|PDF Chapitre 1 — Architecture, Installation & Configuration]]
- 📄 [[Chapitre2_ADDS.pdf|PDF Chapitre 2 — AD DS (Utilisateurs, Groupes & Ressources)]]
- 📄 [[Chapitre3_Services_DNS_DHCP_GPO.pdf|PDF Chapitre 3 — Services DNS, DHCP, GPO & Clients]]
- 📄 [[Chapitre4_Durcissement_Manuel_Etudiants.pdf|PDF Chapitre 4 — Sécurité, Hardening, Journalisation & Supervision]]

---

### 📖 I. Notes de Cours & Fiches de Révision (`cours/`)
1. [[01_Cadrage_Lab_Adressage_IP_&_Fondamentaux_Windows|01. Cadrage, Architecture du Lab, Adressage IP & Fondamentaux Windows]] *(Notes du tableau oral)*
   - Décodage intégral de la séance 1 (volume horaire, prérequis CCNA/CCNP, hyperviseurs Type 1 vs Type 2, P2V, plan `10.10.10.1/24`).
2. [[01_Chapitre1_Architecture_Installation_Configuration_Windows_Server|01. Chapitre 1 — Architecture, Installation & Configuration de Windows Server]] *(Sommaire §0–§1.16 + exercices corrigés)*
   - Client–serveur, éditions vs GUI/Core, noyau/services/registre/NTFS, AD DS vs promotion, topologie `192.168.10.0/24`, ports, MMC/Sconfig, PowerShell, `Inventory-Lab.ps1`, diagnostic en 4 couches, 15 questions, QCM et 3 études de cas corrigées.
3. [[02_Chapitre2_ADDS_Utilisateurs_Groupes_Ressources|02. Chapitre 2 — Active Directory Domain Services (AD DS) : Utilisateurs, Groupes & Ressources]] *(Sommaire Modules 1–6 + exercices corrigés)*
   - Forêt/arbre/domaine/OU, `sAMAccountName`/`UPN`/`SID`, groupes `GG-`/`DL-`/`Universal`, modèle `AGDLP`, permissions effectives `SMB` + `NTFS`, promotion GUI & Core (`DSRM`), lab PowerShell (`cpstogo.local`), 15 questions de compréhension, 8 exercices et cas pratique *Adiyo Trading* corrigés.
4. [[03_Chapitre3_DNS_DHCP_GPO_Integration_Clients|03. Chapitre 3 — DNS, DHCP, GPO & Intégration des Postes Clients]] *(Sommaire Modules 1–6 + exercices corrigés)*
   - Triptyque & dépendances, enregistrements `A`/`PTR`/`CNAME`/`SRV`, DHCP (`DORA`, scope `CPSTOGO-LAN`, options `003`/`006`/`015`, autorisation `Add-DhcpServerInDC`), GPO (`LSDOU`, `Enforced`, `Block Inheritance`), jonction client & diagnostic (`nltest`, `w32tm`, `gpresult`), 15 questions, 8 exercices et travail personnel site distant corrigés.
5. [[04_Chapitre4_Securite_Hardening_Journalisation_Supervision|04. Chapitre 4 — Sécurité, Hardening, Journalisation & Supervision]] *(Sommaire Modules 1–3 + Labs 1–5 + exercices corrigés)*
   - 5 principes du hardening (`NLA`, `SMBv1`, `Spooler`, politique mots de passe, pare-feu `21`/`23`), journaux & `Event IDs` (`4625`, `4768`/`4769`, `4013`, `13508`), supervision (`Get-Counter`, `logman`), `WSUS` (`wsusutil.exe`), 9 questions de compréhension, 8 exercices et auto-validation des 5 Labs corrigés.

---

### 📝 II. Travaux Dirigés, Questionnaires & TP (`exercices/` & `tp/`)
- [[Questionnaire_Revision_Chapitre_1|📝 Questionnaire de Révision, QCM & Études de Cas — Chapitre 1]]
  - 15 questions de connaissance, Mini-QCM (8 questions), exercice de conflit IP, 3 études de cas, travail PowerShell (`WinRM`/`W32Time`) et barème TP1, avec corrigés pliables.

---

### 📅 III. Syllabus, Progression & Validation du Module (20 h)

- **Évaluation :** Devoir écrit individuel (**50 %**) + Contrôle continu (**50 %** : TP et feuilles de contrôle 20 %, Projet intégrateur 20 %, Restitution & diagnostic oral 10 %).
- **Projet intégrateur :** Mini-SI Windows Server isolé (`ad.ascencia.test`) pour une PME (Direction, Comptabilité, RH, Informatique) : DC avec DNS, serveur de ressources Core, poste client Windows, OU/comptes/groupes, partages SMB/NTFS, GPO de sécurité, durcissement, script d'inventaire et dossier technique.

| Séance | Thématique | Théorie / Pratique | Livrable / Validation minimale | Fait |
| :---: | :--- | :---: | :--- | :---: |
| **1** | Installation, architecture et configuration initiale | 1h30 / 2h30 | GUI et Core démarrent ; IPv4 et noms d'hôtes vérifiés ; AD DS installé sans promotion | ☐ |
| **2** | AD DS, OU, identités, groupes et ressources | 1h30 / 2h30 | Contrôleur AD DS actif ; OU, comptes, AGDLP et accès SMB/NTFS testés | ☐ |
| **3** | DNS, DHCP, GPO et intégration des clients | 1h30 / 2h30 | Résolution DNS, bail DHCP, GPO et jonction client démontrés | ☐ |
| **4** | Sécurité, journaux, performance et WSUS | 1h30 / 2h30 | Journaux, matrice de durcissement, PerfMon et politique MAJ documentés | ☐ |
| **5** | Dépannage, automatisation et projet final | 2h / 2h | Diagnostic (`dcdiag`, `repadmin`), script CSV et dossier d'architecture présentés | ☐ |

---

## 📊 Récapitulatif Dataview du Module

```dataview
TABLE chapitre AS "Chapitre / Séance", type AS "Type", tags AS "Mots-clés"
FROM "🌿 Domaines/Études_&_Cours/Notes_de_Cours/Semmestre_1/Architecture_Systeme_et_Reseau_Windows"
SORT file.name ASC
```
