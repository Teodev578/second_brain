---
type: note-cours
created: 2026-11-29
matiere: "Architecture Système et Réseau Windows"
chapitre: "04 - Sécurité, Hardening, Journalisation et Supervision"
enseignant: "M. Marney Elom MENSAH"
tags:
  - etudes
  - cours
  - fiche-revision
  - windows-server
  - securite
  - hardening
  - logs
  - wsus
  - powershell
  - active-recall
parent: "[[MOC_Architecture_Systeme_et_Reseau_Windows]]"
---

# 📖 Chapitre 4 — Sécurité, Hardening, Journalisation et Supervision

> ↖ [[MOC_Architecture_Systeme_et_Reseau_Windows|Hub du Module]] • 📄 [[Chapitre4_Durcissement_Manuel_Etudiants.pdf|Support PDF Chapitre 4]] • ⬅️ [[03_Chapitre3_DNS_DHCP_GPO_Integration_Clients|Chapitre 3 (DNS, DHCP, GPO)]]
> **Matière :** Architecture Systèmes et Windows (Master 1 – IT, ASCENCIA KEYCE) • **Enseignant :** M. Marney Elom MENSAH (RSSI et Responsable Infrastructure, Systèmes, Sécurité & Réseaux) • **Durée :** 4 h (1 h 30 théorie / 2 h 30 TP) (réf. p. 1–3)

> [!abstract] Sommaire officiel du Chapitre 4 *(réf. p. 2)*
> 1. Objectifs de la séance et organisation des 4 heures *(§1.1–1.3, p. 3)*
> 2. Module 1 : Principes du hardening *(40 min)* *(§2.1–2.8, p. 4–6)*
> 3. Module 2 : Journalisation et analyse des logs *(25 min)* *(§3.1–3.5, p. 7–8)*
> 4. Module 3 : Supervision des performances et WSUS *(25 min)* *(§4.1–4.6, p. 9–10)*
> 5. Travaux pratiques : lab complet *(2 h 30)* *(§5.1–5.6, p. 11–12)*
> 6. Annexes A & B : Référence des cmdlets PowerShell et Glossaire *(p. 14–15)*
> 7. Évaluation et révision — Exercices et validation des Labs corrigés *(§6.1–6.2 & Annexe C, p. 13 & 16)*

---

## 1. Objectifs de la séance et organisation des 4 heures *(réf. §1.1–1.3, p. 3)*

### 1.1. Présentation et objectifs d'apprentissage *(réf. §1.1–1.2, p. 3)*
Après avoir déployé `AD DS`, `DNS`, `DHCP` et `GPO` (Chapitres 2 et 3), cette séance ajoute la couche de sécurisation indispensable. Un ingénieur systèmes assure **cinq fonctions** :
1. **Protection** (`hardening` — durcissement du système, réf. Annexe B p. 15).
2. **Surveillance** (journalisation / collecte des logs).
3. **Détection** (analyse des événements et `Event IDs`).
4. **Prévention** (gestion centralisée des mises à jour avec **`WSUS`**, *Windows Server Update Services*, réf. Annexe B p. 15).
5. **Investigation** (logs et compteurs de performance).

À l'issue de la séance, il faut savoir : durcir `RDP` avec **`NLA`**, désactiver **`SMBv1`** et **`NTLMv1`**, stopper les services inutiles, renforcer la politique de mots de passe, configurer le pare-feu avancé, analyser les `Event IDs` critiques, superviser CPU/RAM/disques/réseau (`Get-Counter`, `logman`) et préparer `WSUS`.

### 1.2. Répartition des 4 heures et fil conducteur *(réf. §1.3, p. 3)*

| Partie | Contenu | Durée | Mode *(réf. §1.3, p. 3)* |
| :---: | :--- | :---: | :---: |
| **Module 1** | Principes du hardening, zones critiques, `RDP`, `SMBv1`, services, mots de passe | 40 min | Cours |
| **Module 2** | Journalisation : journaux Windows, `Event IDs`, analyse `GUI` et `PowerShell` | 25 min | Cours |
| **Module 3** | Supervision des performances, `Data Collector Sets`, `WSUS` | 25 min | Cours |
| **Lab 1** | Hardening : `RDP NLA`, `SMBv1`, service `Spooler`, politique de mots de passe | 45 min | TP |
| **Lab 2** | Pare-feu avancé : règles de blocage (`21`/`23`) et activation sélective | 25 min | TP |
| **Lab 3** | Analyse des logs : `Event IDs` `4625`, `4768`/`4769`, `4013`, `13508` | 30 min | TP |
| **Lab 4** | Supervision : `Get-Counter`, `Data Collector Set` (`logman`) | 25 min | TP |
| **Lab 5** | Installation et préparation de `WSUS` | 25 min | TP |

- **Fil conducteur** *(réf. §1.3, p. 3)* : durcissement et supervision du contrôleur de domaine **`SRV-AD-01`** (`192.168.10.10`) du domaine **`cpstogo.local`**.

---

## 2. Module 1 : Principes du hardening *(40 min)* *(réf. §2.1–2.8, p. 4–6)*

### 2.1. Pourquoi sécuriser, 5 principes et 6 zones critiques *(réf. §2.1–2.3, p. 4)*
Une seule faille sur un `DC` compromet toute l'entreprise (l'annuaire détient toutes les identités et droits). Le **hardening** (durcissement, réf. Annexe B p. 15) applique **5 principes** :
1. **Réduire la surface d'attaque** (ensemble des points d'entrée exploitables, réf. Annexe B p. 15) $\to$ ne laisser ouverts que les ports nécessaires.
2. **Éliminer les expositions inutiles** $\to$ supprimer services et protocoles non essentiels (ex. service `Spooler` sur un `DC`).
3. **Renforcer les politiques d'accès** $\to$ contrôles stricts (`NLA` sur `RDP`, mots de passe robustes).
4. **Sécurité par défaut (`Default deny`)** $\to$ bloquer tout trafic non explicitement autorisé (réf. Annexe B p. 15).
5. **Désactiver les protocoles obsolètes** $\to$ bannir **`SMBv1`** et **`NTLMv1`**.

**Les 6 zones critiques** *(§2.3, p. 4)* : **Comptes locaux** (désactiver les inutiles, gérer par `GPO`), **`RDP`** (`NLA` obligatoire), **Pare-feu** (filtrage strict), **`SMBv1`** (désactivation), **`NTLMv1`** (désactivation — ancien protocole d'authentification vulnérable, réf. Annexe B p. 15) et **Services** (désactivation des inutiles).

### 2.2. Sécuriser l'accès distant RDP avec NLA *(réf. §2.4, p. 4–5)*
**`NLA`** (*Network Level Authentication* — authentification au niveau réseau avant l'ouverture de session `RDP`, réf. Annexe B p. 15) empêche le serveur d'allouer des ressources à une connexion non authentifiée (protection contre déni de service et failles pré-authentification).
- **En `GUI`** : *Propriétés système $\to$ onglet Distant (`Remote`) $\to$ Autoriser uniquement les connexions avec `NLA`*.
- **En `Core` (`PowerShell`)** :

```powershell
# Activer NLA (valeur 1) et vérifier (réf. §2.4, p. 4–5)
Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp" `
  -Name "UserAuthentication" -Value 1
Get-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp" `
  -Name "UserAuthentication"
```

> [!warning] Correction par rapport aux diapositives *(réf. §2.4, p. 5)*
> La diapositive 6 indiquait la clé `Terminal Server` sans le sous-chemin **`\WinStations\RDP-Tcp`** (et coupait mal la commande). Utiliser impérativement le chemin complet ci-dessus.

### 2.3. Désactiver SMBv1 *(réf. §2.5, p. 5)*
**`SMBv1`** (version obsolète des années 1980 exploitée par les rançongiciels **WannaCry** et **NotPetya**, réf. §2.5 p. 5 & Annexe B p. 15) doit être désactivé — **après avoir audité** les équipements anciens (copieurs, NAS) dans le journal `Microsoft-Windows-SMBServer/Audit` pour éviter de couper des accès métier :

```powershell
Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol
Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force
Remove-WindowsFeature FS-SMB1
# Sur un poste client Windows 10/11 :
# Disable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol
```

### 2.4. Désactiver les services non nécessaires (`Spooler`) *(réf. §2.6, p. 5–6)*
Le service **`Spooler`** (*gestionnaire d'impression*, cible de la faille critique ***PrintNightmare*** permettant l'exécution de code à distance) est inutile sur un `DC` et doit être désactivé (`services.msc` en `GUI`). **Attention :** ne jamais désactiver un service critique d'`AD` (`Netlogon`, `DNS Server`, `Kerberos Key Distribution Center`).

```powershell
Set-Service -Name "Spooler" -StartupType Disabled
Stop-Service -Name "Spooler" -Force
Get-Service | Where-Object { $_.Status -eq "Running" } | Select-Object Name, DisplayName
```

### 2.5. Politique de mots de passe du domaine *(réf. §2.7, p. 6)*
Définie dans la **`Default Domain Policy`** (standards du support : **12 caractères minimum**, historique de **24**, expiration à **60 jours**, verrouillage après **5 échecs** pendant **30 minutes** ; MFA recommandée pour les comptes à privilèges) :

```powershell
Set-ADDefaultDomainPasswordPolicy -Identity "cpstogo.local" `
  -MinPasswordLength 12 -PasswordHistoryCount 24 -MaxPasswordAge 60.00:00:00
Set-ADDefaultDomainPasswordPolicy -Identity "cpstogo.local" `
  -LockoutThreshold 5 -LockoutDuration 00:30:00 -LockoutObservationWindow 00:30:00
Get-ADDefaultDomainPasswordPolicy -Identity "cpstogo.local"
```

---

## 3. Module 2 : Journalisation et analyse des logs *(25 min)* *(réf. §3.1–3.5, p. 7–8)*

### 3.1. Les six journaux critiques et les Event IDs à surveiller *(réf. §3.1–3.3, p. 7)*
Les journaux détectent attaques, pannes `DNS`/`DHCP`/`AD` et erreurs matérielles/logicielles :

| Journal Windows | Contenu et utilité *(réf. §3.2, p. 7)* |
| :--- | :--- |
| **`Security`** | Authentifications, accès refusés, modifications de permissions |
| **`System`** | Services, pilotes et événements système critiques |
| **`Directory Service`** | Événements Active Directory, réplication, authentification Kerberos |
| **`DNS Server`** | Anomalies `DNS`, échecs de résolution, problèmes de zone |
| **`Application`** | Plantages logiciels et erreurs applicatives |
| **`DFS Replication`** | Erreurs de réplication `SYSVOL` et problèmes de synchronisation |

| `Event ID` | Signification | Pourquoi le surveiller *(réf. §3.3, p. 7)* |
| :---: | :--- | :--- |
| **`4625`** | Échec d'authentification (`Security`) | Tentatives refusées, détection d'attaque par **`brute force`** (essais répétés de mots de passe, réf. Annexe B p. 15) |
| **`4768` / `4769`** | Demandes de tickets Kerberos (`TGT` *Ticket Granting Ticket* / `TGS` *Ticket Granting Service*) | Activité d'authentification anormale ou attaque Kerberos |
| **`4013`** | Événement du service `DNS` signalant un problème de démarrage (attente `AD`) | Panne ou blocage critique du service `DNS` |
| **`13508`** | Événement de réplication `SYSVOL` (contexte **`FRS`**, *File Replication Service*) | Synchronisation des `GPO` interrompue |

*(Précaution §3.3, p. 7 : la signification exacte de `4013` et `13508` varie selon la version de Windows Server et l'usage de `FRS` vs `DFSR` — toujours lire le message complet de l'événement.)*

### 3.2. Analyse GUI et PowerShell *(réf. §3.4, p. 7–8)*
- **En `GUI`** : console **`eventvwr.msc`** (filtres et vues personnalisées).
- **En `Core` (`PowerShell`)** : préférer **`-FilterHashtable`** (filtrage côté système très rapide) à `Where-Object`, et préférer **`Export-Csv`** à `Export-Clixml` (utilisé dans les diapositives mais peu lisible hors PowerShell, réf. §3.4 p. 8) :

```powershell
# 20 derniers événements Security et ciblage des échecs 4625 (réf. §3.4, p. 7–8)
Get-WinEvent -LogName Security -MaxEvents 20
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625 } -MaxEvents 50

# Export CSV lisible (le dossier C:\Logs doit exister)
Get-WinEvent -LogName System -MaxEvents 500 |
  Select-Object TimeCreated, Id, LevelDisplayName, Message |
  Export-Csv -Path "C:\Logs\System.csv" -NoTypeInformation
```

---

## 4. Module 3 : Supervision des performances et WSUS *(25 min)* *(réf. §4.1–4.6, p. 9–10)*

### 4.1. Ressources clés, seuils et mesures directes (`Get-Counter`) *(réf. §4.1–4.2, p. 9)*

| Compteur de performance *(réf. §4.1, p. 9)* | Seuil critique indicatif | Interprétation |
| :--- | :--- | :--- |
| `\Processor(_Total)\% Processor Time` | **> 85 %** | Performances dégradées si durable |
| `\Memory\Available MBytes` | **< 500 Mo** | Risque de pagination (**`swap`**) excessive |
| `\PhysicalDisk(_Total)\Avg. Disk Queue Length` | **> 2** par disque | Disque saturé, temps de réponse élevés |
| `Network — Bytes/sec` | Pas de seuil fixe | Comparer à la capacité nominale de la carte |

```powershell
# Mesures ponctuelles et échantillonnage (6 mesures espacées de 10 s, réf. §4.2, p. 9)
Get-Counter '\Processor(_Total)\% Processor Time'
Get-Counter '\Memory\Available MBytes'
Get-Counter '\PhysicalDisk(_Total)\Avg. Disk Queue Length'
Get-Counter -Counter '\Processor(_Total)\% Processor Time' -SampleInterval 10 -MaxSamples 6
```

### 4.2. Collecte automatique dans la durée : Data Collector Sets (`logman`) *(réf. §4.3, p. 9)*
Contrairement à `Get-Counter` (instantané à l'instant $t$), un **`Data Collector Set`** (créé via **`perfmon`** en `GUI` ou **`logman`** en `Core`, réf. Annexe B p. 15) enregistre les tendances et capture les pannes intermittentes. **Vigilance :** un intervalle court sur une longue durée produit des fichiers `.blg` volumineux.

```powershell
New-Item -Path "C:\Logs" -ItemType Directory -Force
logman create counter Perf-CPSTOGO -c "\Processor(_Total)\% Processor Time" -si 00:00:10 -f bin -o C:\Logs\Perf.blg
logman start Perf-CPSTOGO
logman query Perf-CPSTOGO
logman stop Perf-CPSTOGO
```

### 4.3. WSUS : gestion centralisée des mises à jour *(réf. §4.4–4.5, p. 10)*
**`WSUS`** (*Windows Server Update Services*, réf. Annexe B p. 15) télécharge les correctifs **une seule fois** depuis Internet, puis les distribue au parc après **approbation** par l'administrateur (maîtrise du cycle de vie, économie de bande passante, conformité). Base de données : **`WID`** (*Windows Internal Database*, intégrée pour labo/PME, réf. Annexe B p. 15) ou `SQL Server`.

```powershell
# Installation et post-installation WSUS en mode Core (réf. §4.5, p. 10)
Install-WindowsFeature -Name UpdateServices -IncludeManagementTools
& "$env:ProgramFiles\Update Services\Tools\wsusutil.exe" postinstall CONTENT_DIR=D:\WSUS
Invoke-WsusServerCleanup -CleanupObsoleteUpdates
Get-WsusUpdate -Approval Unapproved
```

> [!warning] Correction majeure par rapport aux diapositives *(réf. §4.5, p. 10)*
> La diapositive 18 citait `Invoke-WsusServerConfiguration -PortNumber 8530` : **cette cmdlet n'existe pas** dans `UpdateServices`. La post-installation passe par **`wsusutil.exe postinstall`** (ports par défaut : **`8530` HTTP**, **`8531` HTTPS**). En laboratoire sans Internet, la synchronisation échoue normalement : documenter l'erreur et vérifier l'installation/stockage.

---

## 5. Travaux pratiques : lab complet *(2 h 30)* *(réf. §5.1–5.6, p. 11–12)*

Les 5 Labs s'exécutent dans PowerShell élevé sur `SRV-AD-01` (`cpstogo.local`) avec traçabilité complète :
- **Lab 1 — Hardening (45 min)** *(§5.2, p. 11)* : activer `NLA`, désactiver `SMBv1`, arrêter/désactiver `Spooler`, appliquer la politique mots de passe (`12` car., `24` hist., `60 j`).
- **Lab 2 — Pare-feu avancé (25 min)** *(§5.3, p. 11–12)* : bloquer `FTP` (`21 TCP`) et `Telnet` (`23 TCP`), activer sélectivement des groupes de règles.
  > [!warning] Piège de langue Windows dans Lab 2 *(réf. §5.3, p. 11–12)*
  > La diapositive 10 utilisait `Enable-NetFirewallRule -DisplayGroup "File And Printer Sharing"`, qui **échoue sur un Windows en français**. Toujours rechercher le nom réel du groupe avec `Get-NetFirewallRule` avant de l'activer.
- **Lab 3 — Analyse des logs (30 min)** *(§5.4, p. 12)* : lister 20 derniers `Security`, extraire `4625` via `-FilterHashtable`, repérer `4768`/`4769`, exporter `System` ou `Directory Service` en `.csv`, interpréter chaque `Event ID`.
- **Lab 4 — Supervision (25 min)** *(§5.5, p. 12)* : `Get-Counter` CPU/RAM/Disque, créer `Perf-CPSTOGO` avec `logman`, démarrer 1 min, arrêter, vérifier `C:\Logs\Perf.blg`.
- **Lab 5 — WSUS (25 min)** *(§5.6, p. 12)* : installer `UpdateServices`, exécuter `wsusutil.exe postinstall`, tester `Invoke-WsusServerCleanup` et `Get-WsusUpdate`, documenter l'état hors ligne si labo isolé.

```powershell
# Commandes Lab 2 — Blocage FTP (21) et Telnet (23) entrants (réf. §5.3, p. 11)
New-NetFirewallRule -DisplayName "Bloquer FTP entrant"    -Direction Inbound -Protocol TCP -LocalPort 21 -Action Block
New-NetFirewallRule -DisplayName "Bloquer Telnet entrant" -Direction Inbound -Protocol TCP -LocalPort 23 -Action Block
Get-NetFirewallRule -DisplayName "Bloquer*" | Select-Object DisplayName, Enabled, Direction, Action
```

---

## 6. Annexes A & B : Référence des cmdlets PowerShell et Glossaire *(réf. p. 14–15)*

### 6.1. Annexe A : Cmdlets et outils du Chapitre 4 *(réf. p. 14)*

| Commande / Outil | Usage *(réf. Annexe A, p. 14)* |
| :--- | :--- |
| `Set-ItemProperty` / `Get-ItemProperty` | Modifie / lit une valeur du registre (ex. `UserAuthentication` pour `NLA`) |
| `Get-SmbServerConfiguration` / `Set-SmbServerConfiguration` | Affiche / modifie la configuration `SMB` (`EnableSMB1Protocol`) |
| `Remove-WindowsFeature` / `Disable-WindowsOptionalFeature` | Supprime une fonctionnalité serveur (`FS-SMB1`) / désactive sur client (`SMB1Protocol`) |
| `Set-Service` / `Stop-Service` / `Get-Service` | Configure le démarrage, arrête et liste les services (`Spooler`) |
| `Set-ADDefaultDomainPasswordPolicy` / `Get-ADDefaultDomainPasswordPolicy` | Définit / lit la politique de mots de passe du domaine |
| `New-NetFirewallRule` / `Get-NetFirewallRule` / `Enable-NetFirewallRule` | Crée, liste et active des règles du pare-feu Windows |
| `Get-WinEvent` | Interroge les journaux d'événements avec `-FilterHashtable` |
| `Get-Counter` | Mesure ponctuellement les compteurs de performance |
| `logman` | Crée, démarre, interroge et arrête un `Data Collector Set` |
| `Install-WindowsFeature` | Installe un rôle (ex. `UpdateServices` pour `WSUS`) |
| `wsusutil` | Outil de post-installation de `WSUS` (`wsusutil.exe postinstall`) |
| `Invoke-WsusServerCleanup` / `Get-WsusUpdate` | Nettoie `WSUS` / liste les mises à jour (`-Approval Unapproved`) |

### 6.2. Annexe B : Lexique complet du Chapitre 4 *(réf. p. 15)*
- **`Hardening`** : durcissement système (réduction surface d'attaque et désactivation des éléments inutiles).
- **`NLA`** : *Network Level Authentication*, authentification avant établissement d'une session `RDP`.
- **`SMBv1`** : ancienne version vulnérable du protocole de partage de fichiers (à désactiver).
- **`NTLMv1`** : ancien protocole d'authentification vulnérable (à désactiver).
- **`Surface d'attaque`** : ensemble des points par lesquels un attaquant peut tenter d'accéder au système.
- **`Event ID`** : identifiant numérique d'un type d'événement dans les journaux Windows.
- **`Data Collector Set`** : ensemble de compteurs de performance collectés automatiquement dans le temps.
- **`Compteur de performance`** : mesure d'une ressource (`CPU`, mémoire, disque, réseau) exposée par Windows.
- **`WSUS`** : *Windows Server Update Services*, distribution centralisée des mises à jour.
- **`WID`** : *Windows Internal Database*, base de données intégrée utilisée par `WSUS`.
- **`Default deny`** : principe de sécurité bloquant tout trafic non explicitement autorisé.
- **`Brute force`** : attaque testant de nombreux mots de passe sur un même compte.

---

## 7. Évaluation et révision — Exercices et validation des Labs corrigés *(réf. §2.8, §3.5, §4.6, §5.2–5.6, §6.1–6.2 & Annexe C, p. 6–16)*

### Partie A — Questions de compréhension des Modules 1 à 3 *(réf. §2.8, §3.5, §4.6)*

- [ ] **M1.1 — Pourquoi un `DC` doit-il être plus strictement durci qu'un serveur de fichiers ordinaire ?** *(réf. §2.8, p. 6)*
> [!success]- Corrigé M1.1
> Parce que le contrôleur de domaine détient l'**ensemble des identités, condensats de mots de passe et droits** de tout le domaine (`AD DS`) : sa compromission donne accès à toute l'infrastructure, alors qu'un serveur de fichiers n'expose que ses propres partages.

- [ ] **M1.2 — Un admin veut désactiver `NTLMv1` et `SMBv1`. Quelle première information collecter avant d'agir ?** *(réf. §2.8, p. 6)*
> [!success]- Corrigé M1.2
> Identifier les **clients, équipements anciens (copieurs, NAS) ou applications métier qui utilisent encore ces protocoles** via l'audit/journaux (`Microsoft-Windows-SMBServer/Audit` et journaux d'authentification) afin d'éviter une coupure de service brutale.

- [ ] **M1.3 — Pourquoi la désactivation du service `Spooler` est-elle inappropriée sur un serveur d'impression ?** *(réf. §2.8, p. 6)*
> [!success]- Corrigé M1.3
> Parce que `Spooler` est précisément le **service métier** gérant les files d'attente et travaux d'impression : le couper sur un serveur d'impression rendrait le service indisponible (on ne le coupe que là où l'impression n'est pas requise, comme un `DC`).

- [ ] **M2.1 — Un `Event ID 4625` apparaît 200 fois en 10 minutes pour le même compte. Hypothèse et action ?** *(réf. §3.5, p. 8)*
> [!success]- Corrigé M2.1
> **Hypothèse :** tentative d'attaque par **force brute** (*brute force*) ou script/service mal configuré avec mauvais mot de passe. **Actions :** lire le message pour identifier l'IP/machine source, bloquer la source ou verrouiller/désactiver temporairement le compte si nécessaire, et alerter l'administrateur/RSSI.

- [ ] **M2.2 — Pourquoi `4768` et `4769` sont-ils utiles pour surveiller un domaine `AD` ?** *(réf. §3.5, p. 8)*
> [!success]- Corrigé M2.2
> Ils tracent les demandes de tickets Kerberos (`4768` = `TGT` initial ; `4769` = `TGS` vers un service) : leur analyse révèle des connexions depuis des machines/horaires inhabituels, des échecs de chiffrement ou des attaques ciblant Kerberos (ex. *Kerberoasting*, *AS-REP Roasting*).

- [ ] **M2.3 — Quelle différence entre `Where-Object` et `-FilterHashtable` pour lire un journal volumineux ?** *(réf. §3.5, p. 8)*
> [!success]- Corrigé M2.3
> `-FilterHashtable` filtre les événements **directement au niveau du moteur de journaux Windows avant leur transmission** à PowerShell (très rapide), tandis que `Where-Object` charge d'abord tous les objets en mémoire puis les trie côté PowerShell (beaucoup plus lent sur de gros journaux `Security`).

- [ ] **M3.1 — Un serveur affiche 92 % de `CPU` pendant 1 h mais des disques non saturés. Quels compteurs vérifier ensuite ?** *(réf. §4.6, p. 10)*
> [!success]- Corrigé M3.1
> Vérifier la **mémoire** (`\Memory\Available MBytes` et pagination), le **réseau** (`Network — Bytes/sec` en cas de trafic/requêtes massives), et détailler par processus (`\Process(*)\% Processor Time` ou `Get-Process`) pour identifier l'exécutable consommateur.

- [ ] **M3.2 — Pourquoi `WSUS` évite-t-il que chaque poste télécharge les correctifs directement sur Internet ?** *(réf. §4.6, p. 10)*
> [!success]- Corrigé M3.2
> Seul le serveur `WSUS` télécharge les paquets une unique fois depuis Microsoft Update, puis les redistribue en local : cela **économise la bande passante WAN** et permet à l'administrateur de **tester, approuver ou refuser** les correctifs avant déploiement.

- [ ] **M3.3 — Un correctif critique n'est pas approuvé dans `WSUS`. Conséquences et identification ?** *(réf. §4.6, p. 10)*
> [!success]- Corrigé M3.3
> **Conséquence :** le parc reste vulnérable face à une faille critique connue. **Identification :** vérifier dans la console `WSUS` ou avec `Get-WsusUpdate -Approval Unapproved` (et contrôler la conformité des postes).

---

### Partie B — Les 8 Exercices de révision officiels *(réf. §6.1 & Annexe C, p. 13 & 16)*

- [ ] **Ex. 1 :** Citez les cinq principes du hardening et donnez une mesure concrète pour chacun.
> [!success]- Corrigé Ex. 1
> 1. **Réduire la surface d'attaque** $\to$ fermer les ports inutiles au pare-feu.
> 2. **Éliminer les expositions inutiles** $\to$ désactiver `Spooler` sur le `DC`.
> 3. **Renforcer les politiques d'accès** $\to$ activer `NLA` sur `RDP` et politique de mots de passe (12 car.).
> 4. **Sécurité par défaut (`default deny`)** $\to$ pare-feu bloquant par défaut hors règles explicites.
> 5. **Désactiver les protocoles obsolètes** $\to$ désactiver `SMBv1` et `NTLMv1`.

- [ ] **Ex. 2 :** Expliquez pourquoi `NLA` réduit le risque sur `RDP`, et quelle commande l'active en mode `Core`.
> [!success]- Corrigé Ex. 2
> `NLA` impose l'authentification avant d'allouer les ressources de session graphique sur le serveur, réduisant les risques d'attaques pré-authentification et de déni de service. Commande :
> ```powershell
> Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp" -Name "UserAuthentication" -Value 1
> ```

- [ ] **Ex. 3 :** Quelles sont les deux menaces principales liées à `SMBv1` et quelle précaution prendre avant de le désactiver ?
> [!success]- Corrigé Ex. 3
> Menaces : **propagation de rançongiciels/malwares** (`WannaCry`, `NotPetya`) et **exécution de code à distance**. Précaution : vérifier au préalable quels clients/équipements utilisent encore `SMBv1` via les journaux d'audit (`Microsoft-Windows-SMBServer/Audit`).

- [ ] **Ex. 4 :** Rédigez la commande qui bloque le port `21` entrant, puis celle qui liste cette règle.
> [!success]- Corrigé Ex. 4
> ```powershell
> New-NetFirewallRule -DisplayName "Bloquer FTP entrant" -Direction Inbound -Protocol TCP -LocalPort 21 -Action Block
> Get-NetFirewallRule -DisplayName "Bloquer*"
> ```

- [ ] **Ex. 5 :** Un `Event ID 4625` apparaît en série. Quelle information analysez-vous dans le message et quelle est votre première action ?
> [!success]- Corrigé Ex. 5
> Analyser le **compte ciblé**, la **machine/IP source** et le **code d'échec** (révèle une attaque par essais de mots de passe). Première action : identifier/isoler la source, verrouiller ou désactiver le compte ciblé si nécessaire et prévenir l'administrateur.

- [ ] **Ex. 6 :** Donnez la commande `Get-Counter` mesurant la mémoire disponible, et le seuil à partir duquel vous alertez.
> [!success]- Corrigé Ex. 6
> Commande : **`Get-Counter '\Memory\Available MBytes'`**. Seuil d'alerte indicatif : **moins de `500 Mo`** disponibles.

- [ ] **Ex. 7 :** Expliquez la différence entre une mesure ponctuelle (`Get-Counter`) et un `Data Collector Set` (`logman`).
> [!success]- Corrigé Ex. 7
> `Get-Counter` donne une **photographie à l'instant $t$**, alors qu'un `Data Collector Set` (`logman`) **enregistre les métriques dans la durée** (fichier `.blg`), permettant d'analyser des tendances ou des incidents intermittents.

- [ ] **Ex. 8 :** Quel est le rôle de `WSUS`, et pourquoi n'est-il pas nécessaire que chaque poste accède directement à Internet ?
> [!success]- Corrigé Ex. 8
> `WSUS` centralise le téléchargement (une seule fois) puis distribue les mises à jour approuvées au parc interne : les postes n'ont besoin d'accéder qu'au serveur `WSUS` interne (`8530`/`8531`), ce qui limite la bande passante Internet, réduit l'exposition et permet le contrôle des approbations.

---

### Partie C — Auto-contrôle de validation des 5 Labs *(réf. §5.2–5.6 & §6.2, p. 11–13)*

- [ ] **Vérification Lab 1–5 :** Sans regarder le cours, notez la commande de vérification et la valeur attendue pour chacun des 6 contrôles ci-dessous :
  1. État `NLA` sur `RDP`
  2. État `SMBv1` côté serveur
  3. État et démarrage du service `Spooler`
  4. Longueur minimale des mots de passe du domaine
  5. Règles pare-feu créées (`FTP` + `Telnet`)
  6. Fichier généré par `logman` pour `Perf-CPSTOGO`
> [!success]- Corrigé d'auto-validation des Labs
> 1. `Get-ItemProperty "HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server\WinStations\RDP-Tcp" -Name UserAuthentication` $\to$ **`UserAuthentication = 1`**.
> 2. `Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol` $\to$ **`EnableSMB1Protocol = False`**.
> 3. `Get-Service Spooler | Select-Object Status, StartType` $\to$ **`Stopped`** et **`Disabled`**.
> 4. `Get-ADDefaultDomainPasswordPolicy -Identity "cpstogo.local"` $\to$ **`MinPasswordLength = 12`**.
> 5. `Get-NetFirewallRule -DisplayName "Bloquer*"` $\to$ deux règles `Inbound` `Action = Block` sur TCP `21` et `23`.
> 6. `Test-Path C:\Logs\Perf.blg` / `Get-Item C:\Logs\Perf.blg` $\to$ fichier présent dont la taille augmente pendant la collecte.
