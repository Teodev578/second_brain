---
type: moc
created: 2026-11-09
tags:
  - moc
  - etudes
  - cours
  - formation
parent: "[[Acceuil]]"
---

# 🎓 Études, Cours & Formations

> ↖ [[Acceuil|Retour au Dashboard]] • [[Centre_de_control|Centre de Contrôle]]

Bienvenue dans l'espace dédié au suivi académique, à la prise de notes de classe et à la gestion des cours. Cet espace centralise les contenus magistraux, les synthèses de révision active et l'emploi du temps pour articuler les exigences scolaires avec la routine quotidienne et les blocs de Deep Work.

---

## 🗓️ 1. Emploi du Temps & Rythme Hebdomadaire

- 📅 [[Emploi_du_Temps|Consulter et mettre à jour l'Emploi du Temps]]
- 🧠 *Rappel d'articulation rythmique :* Veiller à préserver le sas de décompression (sport à 17h) et le pic de clarté du soir (Deep Work Wolf 18h-22h) en fonction des créneaux de cours en présentiel ou à distance.

---

## 📚 2. Notes de Cours & Synthèses Actives

```dataview
TABLE file.folder AS "Matière / Dossier", date AS "Date", tags AS "Mots-clés"
FROM "🌿 Domaines/Études_&_Cours/Notes_de_Cours"
WHERE type = "cours" OR type = "note-cours"
SORT file.mtime DESC
```

### 🗂️ Matières & Domaines d'Étude (Master 1 – IT)
- **`1GES2140` — Gestion de projet (CAPM) :** *(En attente de supports / notes)*
- **`1ANG2160` — Anglais :** *(En attente de supports / notes)*
- **`1DRV2130` — Éthique & Droit Numérique (Propriété intellectuelle, Contrats, Licences) :**
  - [[Fiche_Revision_Ethique_et_Droit_Numerique|🧠 Fiche de Révision Complète — Éthique & Droit Numérique (1DRV2130)]]
- **`1INF2120` — Optimisation Base de données :**
  - [[Fiche_Revision_Optimisation_BDD|🧠 Fiche de Révision Complète — Optimisation des Bases de Données (M1COM0201)]]
  - [[Fiche_Commandes_Optimisation_BDD|⌨️ Fiche Commandes SQL, Tuning & Diagnostic — Optimisation BDD]]
- **`2INF2120` — Algorithmique avancée :**
  - [[Fiche_Revision_Algorithme_Avancee|🧠 Fiche de Révision Complète — Algorithmique Avancée (M1021)]]
  - [[Expose_V1_Structures_de_Donnees_Avancees|📄 Exposé — Structures de Données Avancées]]
- **`1INF2121` — Cybersécurité — Typologies Offensives/Défensives L1 :**
  - [[Fiche_Revision_Cybersecurite_Typologies_Offensives_Defensives|🧠 Fiche de Révision Complète — Cybersécurité : Typologies Offensives & Défensives (1INF2121)]]
  - [[Rapport_Pentest_Metasploitable2|🛡️ Rapport Pentest — Simulation des 5 étapes (Metasploitable 2)]]
  - [[Rapport_Audit_Vulnerabilites_Metasploitable2|🔍 Rapport d'Audit de Vulnérabilités — Metasploitable 2]]
  - [[Rapport_Exploitation_Vulnerabilites_Metasploitable2|💥 Rapport d'Exploitation — Metasploitable 2]]
  - [[Fiche_Presentation_Pentest_Metasploitable2|🎤 Fiche de Présentation — Pentest Metasploitable 2]]
- **`2INF2121` — Architecture système et Réseau Windows :**
  - [[MOC_Architecture_Systeme_et_Reseau_Windows|🖥️ Hub & Index d'Architecture Système et Réseau Windows]]
  - [[01_Cadrage_Lab_Adressage_IP_&_Fondamentaux_Windows|01. Cadrage, Architecture du Lab, Adressage IP & Fondamentaux Windows]]
  - [[01_Chapitre1_Architecture_Installation_Configuration_Windows_Server|01. Chapitre 1 — Architecture, Installation & Configuration de Windows Server (Fiche de révision)]]
  - [[02_Chapitre2_ADDS_Utilisateurs_Groupes_Ressources|02. Chapitre 2 — AD DS : Utilisateurs, Groupes & Ressources (Fiche de révision)]]
  - [[03_Chapitre3_DNS_DHCP_GPO_Integration_Clients|03. Chapitre 3 — DNS, DHCP, GPO & Intégration Clients (Fiche de révision)]]
  - [[04_Chapitre4_Securite_Hardening_Journalisation_Supervision|04. Chapitre 4 — Sécurité, Hardening, Journalisation & Supervision (Fiche de révision)]]
  - [[Questionnaire_Revision_Chapitre_1|📝 Questionnaire de Révision, QCM & Études de Cas — Chapitre 1]]
- **`1MTH2122` — Théorie des graphes :**
  - [[MOC_Theorie_des_Graphes|🌐 Hub & Index de Théorie des Graphes]]
  - [[01_Introduction_&_Representations_des_Graphes|01. Introduction, Définitions et Représentations Mémoire]]
  - [[02_Proprietes_Fondamentales_des_Graphes|02. Propriétés Fondamentales (Connexité, Arbres, Planarité, Coloriage)]]
  - [[03_Algorithmes_sur_les_Graphes|03. Algorithmes Majeurs (BFS, DFS, Dijkstra, Bellman-Ford, Kruskal, Prim, Ford-Fulkerson)]]
  - [[TD1_Introduction_&_Representations|📝 TD 1. Modélisation, Complexités & Topologies Réseaux]]
  - [[TD2_Proprietes_&_Applications|📝 TD 2. Propriétés Fondamentales & Cas Réseaux]]
  - [[TD3_Algorithmes_&_Routage|📝 TD 3. Algorithmique Avancée, Ordonnancement & Routage Distribué]]
- **`2MTH2122` — Statistiques inférentielles :**
  - [[MOC_Statistiques_Inferentielles|📊 Hub & Index de Statistiques Inférentielles]]
  - [[01_Echantillonnage_et_Estimations|01. Échantillonnage et Estimations]]
  - [[02_Intervalles_de_Confiance|02. Les Intervalles de Confiance]]
  - [[03_Generalites_Tests_Hypotheses|03. Généralités sur les Tests d'Hypothèses]]
  - [[04_Tests_Parametriques|04. Les Tests Paramétriques]]
  - [[05_Tests_Non_Parametriques|05. Tests Non Paramétriques]]
  - [[06_Correlation_et_Regression_Lineaire|06. Corrélation et Régression Linéaire]]
  - [[TD1_Echantillonnage_et_Estimations|📝 TD 1. Échantillonnage et Estimations]]
  - [[TD2_Tests_Hypotheses|📝 TD 2. Tests d'Hypothèses]]
  - [[TD3_Regression_Lineaire|📝 TD 3. Corrélation et Régression Linéaire]]
  - [[TP1_Utilisation_du_Logiciel_R|💻 TP 1. Utilisation du Logiciel R]]
- **`1INF2123` — Internet of Things :** *(En attente de supports / notes)*
- **`2INF2123` — Audit technique et veille technologique :** *(En attente de supports / notes)*
- **`1INF2124` — Intelligence artificielle (Deep Learning & Réseau Neuronal) :** *(En attente de supports / notes)*
- **`2INF2124` — Scrapping de données :**
  - [[Fiche_Revision_Web_Scraping|🧠 Fiche de Révision Complète — Scrapping de Données / Web Scraping (2INF2124)]]
  - [[Expose_V1_Automatisation_Nettoyage_Donnees|📄 Exposé (Thème 5) — Automatisation et Nettoyage des Données]]
  - [[Slides_Expose_Automatisation_Nettoyage_Donnees|🎞️ Slides — Automatisation et Nettoyage des Données]]
- **`1INF2125` — Analyse de besoins et cahier des charges fonctionnel :**
  - [[01_Analyse_des_Besoins_&_Cahier_des_Charges|01. Analyse des Besoins & Cahier des Charges Fonctionnel]]
- **`2INF2125` — Green IT (Développement Durable) :** *(En attente de supports / notes)*
- **`3INF2125` — Modélisation des systèmes d'informations :** *(En attente de supports / notes)*
- Modèle de capture recommandé : [[Template - Note de Cours|📝 Template de Prise de Note & Active Recall]]

---

## 🎯 3. Méthodologie & Révision Haute Efficacité

- [[Fiche_Video_Recommencer_Mes_Etudes|🎓 Ingénierie de la mémoire & Active Recall]] : substitution du résumé passif par des batteries de questions fermées et ouvertes.
- [[Fiche_Video_Reviser_le_Soir|📺 Réviser le soir après les cours]] : gestion de la fatigue cognitive et sanctuarisation de la borne horaire de fin.

---

## 📋 4. Prochains Devoirs & Échéances

```tasks
not done
path includes 🌿 Domaines/Études_&_Cours
sort by due
```
