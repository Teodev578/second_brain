---
type: note-cours
created: 2026-11-29
matiere: "Architecture Système et Réseau Windows"
chapitre: "01 - Architecture, Installation et Configuration de Windows Server"
enseignant: "M. Marney Elom MENSAH"
tags:
  - etudes
  - cours
  - fiche-revision
  - windows-server
  - active-directory
  - powershell
  - reseau
  - active-recall
parent: "[[MOC_Architecture_Systeme_et_Reseau_Windows]]"
---

# 📖 Chapitre 1 — Architecture, Installation et Configuration de Windows Server

> ↖ [[MOC_Architecture_Systeme_et_Reseau_Windows|Hub du Module]] • 📄 [[Chapitre1_Architecture_Systemes_Rseaux_Windows.pdf|Support PDF Chapitre 1]] • 🗒️ [[01_Cadrage_Lab_Adressage_IP_&_Fondamentaux_Windows|Notes du Tableau (Séance 1)]] • 📝 [[Questionnaire_Revision_Chapitre_1|Questionnaire Séparé Ch. 1]] • ➡️ [[02_Chapitre2_ADDS_Utilisateurs_Groupes_Ressources|Chapitre 2 (AD DS)]]
> **Matière :** Architecture Systèmes et Windows (Master 1 – IT, ASCENCIA KEYCE) • **Enseignant :** M. Marney Elom MENSAH (RSSI et Chef de Projets en Digitalisation d'Entreprises) • **Environnement de référence :** Windows Server 2022 (réf. p. 1–2)

> [!abstract] Sommaire de la fiche (aligné sur les sections du support officiel)
> 0. Fiche pédagogique et mode d'emploi (4 h : 1 h 30 théorie / 2 h 30 TP) *(§0.1–0.4, p. 2–3)*
> 1. Rôle de Windows Server dans le système d'information *(§1.1, p. 3–4)*
> 2. Éditions Windows Server et options d'installation *(§1.2, p. 4–5)*
> 3. Architecture interne et composants critiques de Windows *(§1.3, p. 5–6)*
> 4. Rôles serveur et fonctionnalités *(§1.4, p. 6–7)*
> 5. Virtualisation et laboratoire d'architecture *(§1.5, p. 7–8)*
> 6. Préparation réseau avant le déploiement *(§1.6, p. 8)*
> 7. Outils graphiques et consoles Windows Server *(§1.7, p. 8–9)*
> 8. PowerShell : fondements d'une administration fiable *(§1.8, p. 9–10)*
> 9. Méthodologie d'installation de Windows Server *(§1.9, p. 10)*
> 10. Travaux pratiques dirigés : mise en service de deux serveurs (2 h 30) *(§1.10, p. 12–13)*
> 11. Initiation à l'automatisation : script d'inventaire *(§1.11, p. 14)*
> 12. Méthode de diagnostic des problèmes de démarrage *(§1.12, p. 15)*
> 13. Synthèse des compétences & Glossaire de référence *(§1.15–1.16, p. 19)*
> 14. Entraînement, QCM & Études de cas corrigés *(§1.11.2, §1.12.2, §1.13–1.14, p. 14–18)*

---

## 0. Fiche pédagogique et mode d'emploi (4 h : 1 h 30 théorie / 2 h 30 TP) *(réf. §0.1–0.4, p. 2–3)*

### 0.1. Présentation et objectifs opérationnels *(réf. §0.1–0.2, p. 2)*
Ce premier chapitre pose les fondations de l'administration d'un SI (*Système d'Information*) sous Windows Server 2022 (les concepts restent transférables à 2019/2025, réf. §0.1 p. 2). La séance de **4 heures** se répartit en **1 h 30 d'apports théoriques** et **2 h 30 de TP** (*Travaux Pratiques* en binômes avec alternance administrateur / auditeur, réf. §0.1 p. 2 & §1.10 p. 12). À l'issue de la séance, il faut savoir :
- Expliquer l'architecture logique client–serveur et la centralisation des services.
- Distinguer les éditions (`Standard`, `Datacenter`, `Essentials`) des options d'installation (`Desktop Experience` / `GUI` vs `Server Core`).
- Identifier les composants internes (noyau, services, registre, sécurité `NTFS`, `PowerShell`).
- Différencier **rôles serveur** et **fonctionnalités**, installer `AD DS` (*Active Directory Domain Services* — service d'annuaire, réf. §1.16 p. 19) **sans promouvoir** le contrôleur de domaine (`DC`, *Domain Controller*, réf. §1.16 p. 19).
- Concevoir un plan d'adressage `IPv4` (*Internet Protocol version 4*) sur un réseau virtuel isolé, déployer deux `VMs` (*Virtual Machines* — machines virtuelles, réf. §1.16 p. 19), diagnostiquer une panne initiale et rédiger un compte rendu avec preuves.

### 0.2. Prérequis, matériel et sécurité du laboratoire *(réf. §0.3–0.4, p. 2–3)*
Le TP suppose la maîtrise de base de `TCP/IP` (*Transmission Control Protocol / Internet Protocol* — adresse, masque, passerelle, résolution de noms), des droits d'administration locale sur un hôte doté d'un **hyperviseur** (logiciel/couche exécutant plusieurs VMs isolées : Hyper-V, VMware Workstation, VirtualBox ou Proxmox, réf. §0.3 p. 2 & §1.16 p. 19) et d'un média `ISO` (*International Organization for Standardization* — image disque d'installation) légal de Windows Server 2022.

> [!warning] Règle de sécurité du laboratoire *(réf. §0.4, p. 2–3)*
> Toutes les adresses, noms et commandes sont destinés à un **environnement isolé**. Ne jamais appliquer de configuration réseau ou de serveur `DHCP` (*Dynamic Host Configuration Protocol*) sur un serveur de production ou sur le réseau réel d'ASCENCIA KEYCE sans autorisation et plan de retour arrière (*rollback*). Les captures d'écran du compte rendu doivent provenir d'actions réellement exécutées.

---

## 1. Rôle de Windows Server dans le système d'information *(réf. §1.1, p. 3–4)*

### 1.1. Serveur, système d'exploitation serveur et service *(réf. §1.1.1, p. 3)*
Un **serveur** est un système physique ou virtuel qui met des ressources à disposition d'autres équipements appelés **clients** (comptes utilisateurs, dossiers partagés, adresses IP, authentification, applications, bases de données). Le **système d'exploitation serveur** assure la gestion du matériel, des processus, du réseau, de la sécurité et des fonctions nécessaires à la fourniture de ces services. **Windows Server** n'est pas un simple poste Windows enrichi : c'est un élément structurant qui doit impérativement être **nommé, sécurisé, documenté, supervisé et sauvegardé** (réf. §1.1.1, p. 3).

### 1.2. Architecture client–serveur et centralisation *(réf. §1.1.2, p. 3)*
Sans administration centralisée, chaque poste gère ses propres comptes et permissions locales, ce qui devient vite ingérable dès que le parc grandit. Le modèle **client–serveur** concentre 6 fonctions majeures sur les serveurs :

| Fonction | Rôle côté serveur | Exemple d'usage *(réf. §1.1.2, p. 3)* |
| :--- | :--- | :--- |
| **Identité** | Contrôler les comptes et l'authentification | Ouverture de session sur un poste du domaine |
| **Nommage** | Résoudre les noms et localiser les services | Trouver le `DC` (*contrôleur de domaine*) via `DNS` (*Domain Name System*, réf. §1.16 p. 19) |
| **Adressage** | Distribuer les configurations IP autorisées | Attribuer une adresse IP à un poste par `DHCP` |
| **Fichiers** | Publier des dossiers avec des permissions | Accès au partage du service RH |
| **Administration** | Appliquer des paramètres à plusieurs postes | Politique de mot de passe ou de pare-feu via `GPO` (*Group Policy Object* — stratégie de groupe) |
| **Virtualisation** | Exécuter plusieurs systèmes isolés sur un hôte | Héberger plusieurs `VMs` sur un hyperviseur |

### 1.3. Les 6 principes de conception d'une infrastructure professionnelle *(réf. §1.1.3, p. 3–4)*
1. **Disponibilité** : service accessible au besoin (supervision, prévention des pannes, rétablissement).
2. **Confidentialité** : accès aux données et partages limité aux seules personnes autorisées.
3. **Intégrité** : configurations et données exactes, traçables et protégées contre toute modification non autorisée.
4. **Maintenabilité** : convention de nommage cohérente, documentation et automatisation pour réduire l'erreur humaine.
5. **Évolutivité** : capacité à ajouter utilisateurs, services ou sites sans reconstruire l'architecture.
6. **Résilience** : stratégie de sauvegarde, plan de restauration et redondance pensés *avant* l'incident.

*(Idée essentielle, réf. §1.1.3.1 p. 4 : la valeur d'un serveur Windows ne vient pas de sa seule puissance matérielle, mais des services partagés, de l'administration cohérente et de la gouvernance des accès.)*

---

## 2. Éditions Windows Server et options d'installation *(réf. §1.2, p. 4–5)*

### 2.1. Choisir une édition selon le besoin *(réf. §1.2.1, p. 4)*
Le choix de l'**édition** (droits d'usage, licences, fonctions) et le choix de l'**option d'installation** (interface graphique ou non) sont **deux décisions indépendantes** (réf. §1.2.1, p. 4) :

| Édition        | Positionnement pédagogique                                    | Points d'attention *(réf. §1.2.1, p. 4)*                                                                                                                           |
| :------------- | :------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Standard**   | Serveurs d'entreprise et virtualisation modérée               | Droits de virtualisation liés aux licences par cœurs de l'hôte et aux conditions Microsoft (ne pas interpréter « 2 VMs » comme une limite matérielle universelle). |
| **Datacenter** | Hôtes à forte densité de virtualisation et centres de données | Droits de virtualisation étendus conditionnés aux licences correspondantes et aux termes d'usage.                                                                  |
| **Essentials** | Certaines petites organisations selon la version              | Vérifier la disponibilité, les limites et modalités propres à la version considérée.                                                                               |

### 2.2. Desktop Experience (GUI) vs Server Core *(réf. §1.2.2, p. 4)*

| Critère | `Desktop Experience` (`GUI`, *Graphical User Interface*, réf. §1.16 p. 19) | `Server Core` (sans bureau graphique complet, réf. §1.16 p. 19) |
| :--- | :--- | :--- |
| **Interface** | Bureau complet, menus, `Server Manager` et consoles locales | Pas de bureau graphique complet |
| **Administration** | Interface graphique et `PowerShell` | `Sconfig` (menu texte de configuration), `PowerShell` et outils distants (`RSAT`, *Remote Server Administration Tools*, réf. §1.16 p. 19) |
| **Surface d'attaque** | Composants graphiques supplémentaires exposés | Moins de composants locaux à maintenir et corriger |
| **Formation** | Approche intuitive pour découvrir les consoles | Entraînement à l'automatisation |
| **Cas d'usage** | Applications ou logiciels métier exigeant une interface locale | Services d'infrastructure compatibles (`AD DS`, `DNS`, fichiers) administrés à distance |
| **Changement ultérieur** | Passage vers Core **non pris en charge sans réinstallation** | Passage vers GUI **non pris en charge sans réinstallation** |

> [!warning] Idées reçues à éviter *(réf. §1.2.2, p. 4)*
> - **Pas de gain fixe universel de « 40 % de ressources »** en Server Core : le gain réel dépend du rôle, de la charge, des mises à jour et des composants installés *(note : ce chiffre indicatif apparaît à titre illustratif dans le support du Chapitre 2 §2.3, mais le Chapitre 1 rappelle qu'il ne doit pas être érigé en règle universelle)*.
> - **Server Core ne garantit pas la sécurité à lui seul** : il réduit les composants graphiques, mais doit toujours être durci, corrigé et configuré.
> - Sous **Windows Server 2022/2025**, le basculement `GUI` $\leftrightarrow$ `Core` après installation n'est **pas supporté** : le choix initial est structurant.

### 2.3. Démarche de décision en 5 étapes *(réf. §1.2.3, p. 4–5)*
1. Recenser applications, rôles et contraintes de compatibilité.
2. Vérifier les exigences d'administration, d'exploitation et de support.
3. Choisir l'**édition** selon l'échelle et les droits de licence.
4. Choisir **`GUI` ou `Core`** selon les fonctionnalités requises et les compétences de l'équipe.
5. Documenter le choix, les risques et la stratégie de maintenance.

---

## 3. Architecture interne et composants critiques de Windows *(réf. §1.3, p. 5–6)*

### 3.1. Noyau Windows NT et gestion des ressources *(réf. §1.3.1, p. 5)*
Le **noyau Windows NT** (*New Technology*) gère les fonctions bas niveau : ordonnancement des processeurs (`CPU`), mémoire virtuelle, interruptions et synchronisation, en reliant les applications au matériel. Une panne matérielle, un pilote défectueux ou une pression mémoire affecte donc plusieurs services simultanément.

### 3.2. Services et processus Windows *(réf. §1.3.2, p. 5)*
Un **service Windows** est un programme d'arrière-plan doté d'un nom, d'un état (`Running` / `Stopped`), d'un type de démarrage et parfois de dépendances. **Règle absolue** : ne jamais désactiver un service simplement parce que son nom est inconnu (risque de rupture de dépendance en production).

| Service / composant | Fonction | À observer *(réf. §1.3.2, p. 5)* |
| :--- | :--- | :--- |
| **`W32Time`** | Synchronisation de l'horloge (*Windows Time*, critique pour Kerberos) | État, source de temps, dérive |
| **`WinRM`** | *Windows Remote Management* — administration distante (port `5985 TCP` HTTP, réf. §1.6.3 p. 8) | Statut, écoute et pare-feu |
| **`DNS`** | Service de noms (si le rôle est installé) | Résolution, zones, journaux |
| **`Netlogon`** | Fonctions de domaine sur un `DC` | À interpréter *après* promotion |
| **`Event Log`** | Collecte des événements Windows | Journaux `System`, `Application`, `Security` |

```powershell
# Vérifier en lecture seule des services critiques (réf. §1.3.2, p. 5)
Get-Service -Name W32Time,WinRM
Get-Service | Where-Object Status -eq "Running" | Select-Object -First 10 Name,Status
```

### 3.3. Registre Windows, comptes et profils *(réf. §1.3.3, p. 5)*
Le **registre Windows** est une base de données hiérarchique de paramètres :
- **`HKLM`** (*HKEY_LOCAL_MACHINE*) : paramètres locaux globaux de la machine.
- **`HKCU`** (*HKEY_CURRENT_USER*) : vue des paramètres de l'utilisateur courant.
Toute modification directe doit rester exceptionnelle, documentée et précédée d'une sauvegarde.

```powershell
# Lecture seule de la version Windows dans le registre (réf. §1.3.3, p. 5)
Get-ItemProperty -Path "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion" | Select-Object ProductName,CurrentBuild
```

### 3.4. Système de fichiers et sécurité *(réf. §1.3.4, p. 5)*
**`NTFS`** (*New Technology File System*) fournit permissions, journalisation et sécurité des volumes. Les **`ACL`** (*Access Control List* — liste de contrôle d'accès, réf. §1.16 p. 19) définissent quels comptes ou groupes peuvent lire, modifier ou exécuter une ressource (ne jamais accorder de droits à « Tout le monde » par facilité).

### 3.5. Journaux et observabilité *(réf. §1.3.5, p. 5–6)*
L'**Observateur d'événements** (`eventvwr.msc`) et la cmdlet `Get-WinEvent` inspectent l'état du système. Un événement n'est jamais une cause isolée : il faut recouper horodatages, niveau de gravité, source (`ProviderName`) et modifications récentes.

```powershell
# Lire les 8 derniers événements du journal Système (réf. §1.3.5, p. 6)
Get-WinEvent -LogName System -MaxEvents 8 | Select-Object TimeCreated,Id,LevelDisplayName,ProviderName
```

---

## 4. Rôles serveur et fonctionnalités *(réf. §1.4, p. 6–7)*

### 4.1. Différence conceptuelle : Rôle vs Fonctionnalité *(réf. §1.4.1, p. 6)*
- **Rôle serveur** : ensemble de composants fournissant un **service principal** aux utilisateurs ou applications.
- **Fonctionnalité** (*Feature*) : composant complémentaire facilitant l'administration ou ajoutant une capacité transverse.

| Élément | Type | Mission principale *(réf. §1.4.1, p. 6)* |
| :--- | :--- | :--- |
| **`AD DS`** (*Active Directory Domain Services*) | Rôle | Stocker les objets d'annuaire, participer à l'authentification et à l'autorisation |
| **`DNS Server`** | Rôle | Répondre aux requêtes de résolution de noms |
| **`DHCP Server`** | Rôle | Fournir automatiquement des paramètres IP aux clients |
| **`File and Storage Services`** | Rôle / services | Exposer et gérer des ressources de stockage |
| **`Hyper-V`** | Rôle | Héberger des machines virtuelles compatibles |
| **`IIS`** (*Internet Information Services*) | Rôle | Héberger des applications et services web |
| **`RSAT`** / outils AD PowerShell | Fonctionnalités / outils | Administrer des rôles localement ou à distance |
| **`Failover Clustering`** | Fonctionnalité | Créer une infrastructure de cluster de basculement (haute disponibilité) |

### 4.2. Comprendre AD DS avant de l'installer *(réf. §1.4.2, p. 6)*
**Distinction fondamentale** :
- **Installer le rôle `AD DS`** (`Install-WindowsFeature -Name AD-Domain-Services`) : copie uniquement les fichiers binaires et outils d'administration. **Ne crée ni forêt ni domaine fonctionnel.** La séance 1 s'arrête ici.
- **Promouvoir en `DC`** (`Install-ADDSForest`, étudié au [[02_Chapitre2_ADDS_Utilisateurs_Groupes_Ressources|Chapitre 2]]) : construit ou rejoint la base d'annuaire et active le domaine.

### 4.3. Pourquoi le DNS est déterminant pour Active Directory *(réf. §1.4.3, p. 6)*
Les clients localisent les contrôleurs de domaine par des requêtes `DNS` ciblant des enregistrements de service **`SRV`** (*Service Locator* — localisation de service). Une panne ou absence de `DNS` bloque l'ouverture de session même si le `ping` IP répond.

> [!important] Quatre états DNS distincts à ne jamais confondre *(réf. §1.4.3, p. 6)*
> 1. Rôle DNS **installé** (`InstallState = Installed`).
> 2. Service DNS **démarré**.
> 3. Zone DNS **configurée**.
> 4. **Résolution du domaine réussie** (un échec de `nslookup ad.ascencia.test` en séance 1 est normal avant la promotion du `DC` en séance 2).

---

## 5. Virtualisation et laboratoire d'architecture *(réf. §1.5, p. 7–8)*

### 5.1. Hôte, hyperviseur et modes réseau *(réf. §1.5.1–1.5.2, p. 7)*
Un **hyperviseur** exécute plusieurs `VMs` isolées (`vCPU`, `RAM`, disque virtuel, carte réseau) sur un hôte physique.

| Mode réseau VM | Principe | Utilisation pédagogique *(réf. §1.5.2, p. 7)* |
| :--- | :--- | :--- |
| **Réseau interne / `Host-only`** | Communication entre VMs (et parfois l'hôte), isolée du `LAN` (*Local Area Network*) réel | **Mode conseillé** pour le TP ; pas de passerelle sans routeur virtuel |
| **`NAT`** (*Network Address Translation*, réf. §1.16 p. 19) | Traduction d'adresses via l'hyperviseur pour sortir vers l'extérieur | Utile pour les mises à jour si maîtrisé |
| **Pont / `Bridged`** | La VM apparaît directement sur le réseau physique réel | **À éviter** pour les TP AD/DHCP hors autorisation (conflit IP / serveur DHCP pirate) |

### 5.2. Gabarits des VMs et topologie pédagogique *(réf. §1.5.3–1.5.4, p. 7)*
Toutes les machines sont connectées au même commutateur virtuel isolé :
- **`SRV-AD-01`** (`Windows Server 2022 GUI`, `2 vCPU`, `4 Go RAM`, `60 Go` disque — repères pédagogiques) : futur `AD DS` / `DNS`.
- **`SRV-CORE-01`** (`Windows Server 2022 Core`, `2 vCPU`, `2–4 Go RAM`, `50 Go` disque) : administration sans interface graphique complète.
- **`PC-IT-01`** (facultatif, `Windows 11`, `2 vCPU`, `4 Go RAM`) : poste client de validation ultérieure.

---

## 6. Préparation réseau avant le déploiement *(réf. §1.6, p. 8)*

### 6.1. Adressage IPv4, masque et plan de référence *(réf. §1.6.1–1.6.2, §1.6.4, p. 7–8)*
Le préfixe **`/24`** (notation `CIDR`, *Classless Inter-Domain Routing*) correspond au masque **`255.255.255.0`** (24 bits réseau, 8 bits hôte) : toutes les adresses `192.168.10.x` appartiennent au même sous-réseau `192.168.10.0/24`. Une **passerelle par défaut** (*default gateway*) ne sert qu'à joindre d'autres réseaux : en réseau interne isolé sans routeur réel, **on ne renseigne aucune passerelle fictive** (réf. §1.6.1, p. 7).

| Machine | Nom d'hôte | IPv4 (statique) | DNS client cible *(réf. §1.6.2, p. 8)* |
| :--- | :--- | :--- | :--- |
| **VM 1 (GUI)** | `SRV-AD-01` | `192.168.10.10/24` | `192.168.10.10` une fois DNS configuré |
| **VM 2 (Core)** | `SRV-CORE-01` | `192.168.10.20/24` | `192.168.10.10` lorsque le DNS interne fonctionne |
| **Poste test (option)** | `PC-IT-01` | `192.168.10.30/24` | `192.168.10.10` après installation/config DNS |

- **Convention de nommage** : `SRV-ROLE-NN` (court, unique, descriptif ; réduit les erreurs d'inventaire et d'incident, réf. §1.6.4 p. 8).
- **Erreur classique à éviter** *(réf. §1.6.4, p. 8)* : le support initial (diapositives) montrait parfois `192.168.10.10` sur les deux exemples d'installation ; dans le TP, `SRV-CORE-01` doit impérativement prendre **`192.168.10.20`** pour éviter tout **conflit IP**.

> [!note] Articulation des noms de domaine entre le cours oral, le Chapitre 1 et les Chapitres 2–4
> - Le tableau oral de la Séance 1 ([[01_Cadrage_Lab_Adressage_IP_&_Fondamentaux_Windows|fiche tableau]]) utilisait l'exemple `10.10.10.1/24` (`SRV-DMAD-MSTR01`).
> - Ce Chapitre 1 envisage le nom de domaine de test `ad.ascencia.test` (`192.168.10.0/24`, réf. §1.6.2 p. 8).
> - Les supports officiels des **Chapitres 2, 3 et 4** conservent le même plan IP `192.168.10.0/24` (`SRV-AD-01` en `.10`), mais adoptent comme fil conducteur le domaine fictif **`cpstogo.local`**.

### 6.2. Principaux ports et protocoles à connaître *(réf. §1.6.3, p. 8)*

| Service | Port(s) courants | Utilité *(réf. §1.6.3, p. 8)* |
| :--- | :--- | :--- |
| **`DNS`** | `53 TCP/UDP` | Résolution de noms (`UDP`) et transferts de zone / grosses réponses (`TCP`) |
| **`DHCPv4`** | `67/68 UDP` | Échanges client (`68`) / serveur (`67`) d'adressage |
| **`Kerberos`** | `88 TCP/UDP` | Authentification de domaine par tickets |
| **`NTP` / `W32Time`** | `123 UDP` | Synchronisation de l'heure (*Network Time Protocol*) |
| **`RPC Endpoint Mapper`** | `135 TCP` | Découverte de services `RPC` (*Remote Procedure Call*) + ports dynamiques |
| **`LDAP`** | `389 TCP/UDP` | Accès à l'annuaire (*Lightweight Directory Access Protocol*) |
| **`SMB`** | `445 TCP` | Partage de fichiers et ressources (*Server Message Block*) |
| **`LDAPS`** | `636 TCP` | `LDAP` protégé par `TLS` (*Transport Layer Security*, avec certificat valide) |
| **`RDP`** | `3389 TCP/UDP` | Bureau à distance (*Remote Desktop Protocol*, si autorisé et activé) |
| **`WinRM` HTTP** | `5985 TCP` | Administration distante (*Windows Remote Management*) |

---

## 7. Outils graphiques et consoles Windows Server *(réf. §1.7, p. 8–9)*

- **`Server Manager`** *(réf. §1.7.1, p. 8)* : console centrale de `Desktop Experience` affichant l'état des serveurs, rôles et événements.
- **`MMC`** (*Microsoft Management Console*, réf. §1.7.2 p. 8–9 & §1.16 p. 19) : infrastructure hébergeant des composants logiciels appelés ***snap-ins*** (`.msc`). **Attention** : lancer un raccourci de console n'installe pas le rôle correspondant !
  - `ncpa.cpl` : interfaces réseau (*Network Connections*, GUI).
  - `services.msc` : gestion des services.
  - `eventvwr.msc` : Observateur d'événements (*Event Viewer*).
  - `compmgmt.msc` : administration locale de l'ordinateur (*Computer Management*).
  - `dsa.msc` : Utilisateurs et ordinateurs Active Directory (`ADUC`, après outils AD).
  - `dnsmgmt.msc` : console DNS (après outils DNS).
  - `gpmc.msc` : gestion des `GPO` (après outils GPMC).
- **`Sconfig`, `RSAT` et `WinRM`** *(réf. §1.7.3, p. 9)* : sur `Server Core`, **`Sconfig`** offre un menu texte initial (nom, IP, mises à jour, gestion distante). **`RSAT`** permet l'administration distante via **`WinRM`** (à n'activer que dans un périmètre autorisé et sécurisé).

---

## 8. PowerShell : fondements d'une administration fiable *(réf. §1.8, p. 9–10)*

### 8.1. Pourquoi « PowerShell-first » et anatomie `Verb-Noun` *(réf. §1.8.1–1.8.2, p. 9–10)*
`PowerShell` (réf. §1.16 p. 19) est un shell orienté **objets** : son pipeline (`|`) transmet des objets structurés avec propriétés exploitables (filtrage, tri, export), garantissant **reproductibilité et traçabilité**. Les cmdlets suivent la convention **`Verb-Noun`** (`Action-Ressource`, ex. `Get-Service`).

| Commande | Rôle pédagogique *(réf. §1.8.2, p. 9–10)* |
| :--- | :--- |
| `Get-ComputerInfo` | Inventorier la version du système et ses paramètres |
| `Get-NetAdapter` | Identifier les cartes réseau existantes et leur alias réel |
| `Get-NetIPConfiguration` | Afficher IP, DNS et passerelle |
| `Get-WindowsFeature` | Lister les rôles/fonctionnalités et leur attribut `InstallState` |
| `Install-WindowsFeature` | Ajouter un rôle ou une fonctionnalité |
| `Get-Service` | Contrôler l'état des services |
| `Get-WinEvent` | Inspecter les journaux d'événements récents |
| `Test-NetConnection` | Tester une route, un ping ou un port TCP (`-Port`) |
| `Rename-Computer` | Renommer l'ordinateur (avec `-Restart`) |
| `Get-Help` | Obtenir l'aide et les exemples de syntaxe |

### 8.2. Les 6 règles d'exécution sécurisée *(réf. §1.8.3, p. 10)*
1. N'ouvrir une console élevée (administrateur) que si le privilège est requis.
2. Vérifier le nom exact de l'interface réseau (`"Ethernet"` n'est qu'un exemple).
3. Réaliser un **inventaire en lecture seule** avant toute modification.
4. Journaliser les opérations et les valeurs initiales.
5. Éviter les mots de passe en clair et commandes irréversibles non validées.
6. Ne jamais exécuter en production sans tests, sauvegarde et plan de retour arrière.

---

## 9. Méthodologie d'installation de Windows Server *(réf. §1.9, p. 10)*

1. **Préparation** *(§1.9.1, p. 10)* : vérifier espace disque, RAM hôte, virtualisation CPU, ISO officiel, convention de nommage et plan IP.
2. **Installation `Desktop Experience` (`SRV-AD-01`)** *(§1.9.2, p. 10)* : VM raccordée au switch virtuel interne $\to$ ISO Windows Server 2022 Standard avec `Desktop Experience` $\to$ mot de passe admin robuste $\to$ vérification `Server Manager`.
3. **Installation `Server Core` (`SRV-CORE-01`)** *(§1.9.3, p. 10)* : seconde VM indépendante sur le même réseau isolé $\to$ Standard **sans** `Desktop Experience` $\to$ mot de passe distinct $\to$ repérage de l'interface via `Sconfig` ou PowerShell. **Ne jamais cloner** une VM intégrée à un domaine sans procédure adaptée (`Sysprep` pour régénérer le `SID`, *Security Identifier*).
4. **Contrôles post-installation** *(§1.9.4, p. 10)* :

```powershell
Get-ComputerInfo | Select-Object WindowsProductName,WindowsVersion,OsBuildNumber
Get-NetAdapter | Select-Object Name,Status,LinkSpeed,ifIndex
Get-NetIPConfiguration
```

---

## 10. Travaux pratiques dirigés : mise en service de deux serveurs (2 h 30) *(réf. §1.10, p. 12–13)*

Le TP s'articule en 5 phases : *1. Installation des 2 VMs (40 min)* $\to$ *2. Réseau et nommage (45 min)* $\to$ *3. Installation du rôle AD DS (25 min)* $\to$ *4. Contrôles et diagnostic (25 min)* $\to$ *5. Compte rendu (15 min)* (réf. §1.10, p. 12).

```powershell
# TP A — Inventaire lecture seule sur les deux VMs (§1.10.1, p. 12)
Get-NetAdapter | Format-Table Name,InterfaceDescription,Status,ifIndex
Get-NetIPConfiguration
Get-NetRoute -AddressFamily IPv4 | Select-Object DestinationPrefix,NextHop,RouteMetric

# TP B — Configuration statique GUI (équivalent PowerShell) sur SRV-AD-01 (§1.10.2.2, p. 12)
# (En GUI : Win+R -> ncpa.cpl -> Propriétés TCP/IPv4 ; puis Paramètres système pour renommer)
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress "192.168.10.10" -PrefixLength 24
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses "192.168.10.10"
Rename-Computer -NewName "SRV-AD-01" -Restart

# TP C — Configuration distincte sur SRV-CORE-01 (§1.10.3, p. 13)
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress "192.168.10.20" -PrefixLength 24
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses "192.168.10.10"
Rename-Computer -NewName "SRV-CORE-01" -Restart
# Contrôle post-redémarrage :
hostname
Get-NetIPAddress -AddressFamily IPv4 | Where-Object IPAddress -like "192.168.10.*"
Get-DnsClientServerAddress -AddressFamily IPv4

# TP D — Installation du rôle AD DS (et DNS si prévu) sur SRV-AD-01 SANS promotion (§1.10.4, p. 13)
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools
Install-WindowsFeature -Name DNS -IncludeManagementTools
Get-WindowsFeature -Name AD-Domain-Services,DNS | Select-Object Name,InstallState

# TP E — Vérifications finales (§1.10.5, p. 13)
Test-Connection -ComputerName 192.168.10.10 -Count 2
Test-Connection -ComputerName 192.168.10.20 -Count 2
Get-WinEvent -LogName System -MaxEvents 5 | Select-Object TimeCreated,Id,LevelDisplayName
```

*(Précaution §1.10.2.2 p. 12 : si une IP DHCP ou statique préexiste sur l'interface, ne pas empiler les adresses ; sauvegarder son travail avant `-Restart` ; ne jamais exécuter `Install-ADDSForest` en séance 1, réf. §1.10.4 p. 13.)*

---

## 11. Initiation à l'automatisation : script d'inventaire *(réf. §1.11, p. 14)*

Un script d'inventaire en lecture seule évite les oublis sur un parc de serveurs et produit un rapport horodaté comparable (réf. §1.11.1, p. 14).

```powershell
# Script Inventory-Lab.ps1 (§1.11.1, p. 14)
$repertoire = 'C:\Lab\Rapports'
New-Item -Path $repertoire -ItemType Directory -Force | Out-Null
$nom = $env:COMPUTERNAME
$date = Get-Date -Format 'yyyyMMdd-HHmmss'
$chemin = Join-Path $repertoire "inventaire-$nom-$date.txt"
"Ordinateur : $nom" | Out-File $chemin -Encoding UTF8
"Date : $(Get-Date)" | Out-File $chemin -Append
Get-NetIPConfiguration | Out-String | Out-File $chemin -Append
Get-WindowsFeature -Name AD-Domain-Services,DNS |
  Format-Table Name,InstallState | Out-String |
  Out-File $chemin -Append
Write-Host "Rapport enregistré : $chemin"
```

**Explication ligne par ligne** *(réf. §1.11.2, p. 14)* :
- `New-Item ... -Force` : crée le dossier cible sans erreur s'il existe déjà (`| Out-Null` masque la sortie).
- `` `$env:COMPUTERNAME` `` : variable d'environnement retournant le nom réel de la machine.
- `Get-Date -Format ...` : génère un horodatage pour distinguer les exécutions.
- `Join-Path` : assemble dossier et fichier proprement sans concaténation fragile.
- `Out-File ... -Append` : écrit puis ajoute les blocs suivants au fichier rapport (après `Out-String` pour formater les objets).

---

## 12. Méthode de diagnostic des problèmes de démarrage *(réf. §1.12, p. 15)*

### 12.1. La méthode des 4 couches *(réf. §1.12.1, p. 15)*
Toujours diagnostiquer dans l'ordre des faits observables :
**(1) Machine et carte réseau** $\to$ **(2) Adresse IP et routes** $\to$ **(3) Service visé** $\to$ **(4) Configuration applicative**.

> [!tip] Panne ICMP vs Panne TCP *(réf. §1.10.5 p. 14 & §1.12.1 p. 15)*
> Un `ping` (`ICMP`, *Internet Control Message Protocol*) bloqué par le pare-feu ne prouve pas une coupure réseau totale ; inversement, un `ping` réussi au niveau IP ne prouve pas qu'un service écoute sur son port `TCP` (`Test-NetConnection -ComputerName <hôte> -Port <port>`).

| Symptôme | Hypothèses à vérifier | Contrôles prioritaires *(réf. §1.12.1, p. 15)* |
| :--- | :--- | :--- |
| **Les deux VMs ne communiquent pas** | Réseaux virtuels distincts, carte désactivée, ICMP filtré | `Get-NetAdapter`, `Get-NetIPAddress`, réseau hyperviseur, pare-feu |
| **Conflit d'adresse IP** | Même IPv4 attribuée à deux interfaces | Plan IP, `Get-NetIPConfiguration` sur chaque VM |
| **Nom de domaine non résolu** | Zone DNS absente ou DNS client erroné | État service DNS, IP DNS client, existence de la zone |
| **Server Core difficile à administrer** | Alias réseau inconnu ou WinRM non configuré | `Sconfig`, `Get-NetAdapter`, `Get-Service WinRM` |
| **Rôle absent** | Installation échouée ou rôle non coché | `Get-WindowsFeature`, journaux d'installation |
| **Nom serveur inchangé** | Redémarrage non effectué | `hostname`, `Rename-Computer`, redémarrage |

---

## 13. Synthèse des compétences & Glossaire de référence *(réf. §1.15–1.16, p. 19)*

### 13.1. Checklist de fin de chapitre *(réf. §1.15, p. 19)*
- [ ] Expliquer le rôle de Windows Server dans une architecture client–serveur.
- [ ] Distinguer édition (`Standard`/`Datacenter`) et mode (`GUI`/`Core`) sans les confondre.
- [ ] Reconnaître les composants internes (`NT`, services, registre, `NTFS`/`ACL`) et rôles utiles.
- [ ] Préparer deux VMs avec noms et adresses IP distincts sur réseau isolé.
- [ ] Documenter un état réseau et l'interpréter.
- [ ] Installer `AD DS` sans promouvoir prématurément le serveur en `DC`.
- [ ] Exécuter les contrôles PowerShell et appliquer la méthode de diagnostic en 4 couches.
- [ ] Rédiger un compte rendu factuel avec preuves et limites.

### 13.2. Lexique du chapitre *(réf. §1.16, p. 19)*
- **`AD DS`** (*Active Directory Domain Services*) : service d'annuaire stockant objets, authentification et autorisation.
- **`ACL`** (*Access Control List*) : liste de contrôle d'accès attribuant les permissions sur une ressource.
- **`DC`** (*Domain Controller*) : contrôleur de domaine exécutant les fonctions `AD DS`.
- **`Desktop Experience`** : option d'installation Windows Server avec bureau graphique complet (`GUI`).
- **`DNS`** (*Domain Name System*) : résolution de noms et localisation des services (enregistrements `SRV`).
- **`GUI`** (*Graphical User Interface*) : interface utilisateur graphique.
- **`Hyperviseur`** : logiciel/couche permettant d'exécuter plusieurs `VMs` sur un hôte physique.
- **`IP statique`** : adresse IP fixe sur une interface réseau (indispensable pour un `DC`/`DNS`).
- **`MMC`** (*Microsoft Management Console*) : infrastructure hébergeant les consoles d'administration (`.msc`).
- **`NAT`** (*Network Address Translation*) : traduction d'adresses réseau.
- **`PowerShell`** : shell et langage d'administration orienté objets.
- **`RSAT`** (*Remote Server Administration Tools*) : outils d'administration distante de serveurs.
- **`Server Core`** : option d'installation Windows Server sans bureau graphique complet.
- **`VM`** (*Virtual Machine*) : machine virtuelle exécutée sur un hyperviseur.
- **`WinRM`** (*Windows Remote Management*) : service de gestion distante Windows (`5985 TCP`).

---

## 14. Entraînement, QCM & Études de cas corrigés *(réf. §1.11.2, §1.12.2, §1.13–1.14, p. 14–18)*

> **Mode d'emploi :** Réponds d'abord de mémoire sans déplier les blocs `Corrigé`, puis vérifie chaque point. *(Un questionnaire étendu existe aussi dans [[Questionnaire_Revision_Chapitre_1]].)*

### Partie A — Diagnostic & Travail personnel PowerShell *(réf. §1.11.2 & §1.12.2, p. 14–15)*

- [ ] **D1 (Conflit IP, §1.12.2) —** Vous avez installé deux VMs et attribué `192.168.10.10` aux deux interfaces. Le ping réussit par intermittence et une session distante connecte parfois au mauvais serveur. Expliquez la cause, proposez une correction et citez deux commandes de validation.
> [!success]- Corrigé D1
> - **Cause probable :** conflit d'adresse IPv4 (`192.168.10.10` dupliquée sur le même sous-réseau).
> - **Correction :** attribuer l'IP distincte `192.168.10.20/24` à `SRV-CORE-01` (en conservant `.10` sur `SRV-AD-01`).
> - **Validation :** exécuter `Get-NetIPConfiguration` sur les deux machines pour vérifier l'unicité de l'IP, puis `Test-NetConnection -ComputerName 192.168.10.20 -Port 5985` (sur un service réellement disponible).

- [ ] **TP-Perso (Script `Inventory-Lab.ps1`, §1.11.2) —** Adapter `Inventory-Lab.ps1` pour ajouter la sortie de `Get-Service -Name WinRM,W32Time` et expliquer son utilité diagnostique.
> [!success]- Corrigé TP-Perso
> Ajouter avant le message final :
> ```powershell
> Get-Service -Name WinRM,W32Time | Format-Table Name,Status,StartType | Out-String | Out-File $chemin -Append
> ```
> **Utilité :** vérifier que `WinRM` est prêt pour l'administration distante (`RSAT`) et que `W32Time` fonctionne pour garantir la synchronisation horaire requise par Kerberos. *(Ne jamais écrire de mot de passe dans le rapport.)*

### Partie B — Les 15 Questions de Connaissance *(réf. §1.13.1 & §1.14.1, p. 15–18)*

- [ ] **Q01. Quelle est la différence entre un serveur et un système d'exploitation serveur ?**
> [!success]- Corrigé Q01
> Un **serveur** est un système physique ou virtuel mettant des ressources à disposition ; le **système d'exploitation serveur** fournit l'environnement logiciel pilotant la machine, le matériel, la sécurité et les services.

- [ ] **Q02. Pourquoi les entreprises centralisent-elles les identités et certaines ressources ?**
> [!success]- Corrigé Q02
> La centralisation simplifie l'administration (éviter la gestion poste par poste), assure la cohérence des droits/politiques (`GPO`) et facilite l'audit et la gouvernance des accès.

- [ ] **Q03. Quelle distinction faites-vous entre une édition Windows Server et une option d'installation ?**
> [!success]- Corrigé Q03
> L'**édition** (`Standard`, `Datacenter`, `Essentials`) régit les droits d'usage, licences et fonctionnalités ; l'**option d'installation** (`Desktop Experience / GUI` vs `Server Core`) détermine la présence d'un bureau graphique et le mode d'administration.

- [ ] **Q04. Pourquoi Server Core peut-il réduire la surface d'administration exposée ?**
> [!success]- Corrigé Q04
> Il contient moins de composants graphiques locaux installés à maintenir ou corriger, mais il doit toujours être configuré, durci et mis à jour (il ne garantit pas la sécurité à lui seul).

- [ ] **Q05. Quel est le rôle du noyau Windows NT ?**
> [!success]- Corrigé Q05
> Il gère les fonctions bas niveau : ordonnancement des processeurs, mémoire virtuelle, interruptions et synchronisation entre applications et matériel.

- [ ] **Q06. Que stocke le registre et pourquoi sa modification exige-t-elle de la prudence ?**
> [!success]- Corrigé Q06
> Il stocke les paramètres système (`HKLM`) et applicatifs/utilisateur (`HKCU`). Une modification directe erronée peut déstabiliser le système ou ses services critiques (d'où sauvegarde et documentation préalables).

- [ ] **Q07. Citez quatre rôles Windows Server et leur mission.**
> [!success]- Corrigé Q07
> `AD DS` (annuaire et authentification), `DNS Server` (résolution de noms), `DHCP Server` (attribution automatique d'IP), `File and Storage Services` (stockage/partages) — ou `Hyper-V` (virtualisation), `IIS` (services web).

- [ ] **Q08. Pourquoi faut-il prévoir une adresse IP stable pour un futur contrôleur de domaine ?**
> [!success]- Corrigé Q08
> Une IP fixe garantit un accès prévisible au `DC` et au service `DNS` associé pour l'ensemble du domaine, sans rupture liée à un changement d'adresse.

- [ ] **Q09. Que signifie le préfixe `/24` sur `192.168.10.10/24` ?**
> [!success]- Corrigé Q09
> 24 bits dédiés à la partie réseau, soit le masque `255.255.255.0` (sous-réseau `192.168.10.0/24`).

- [ ] **Q10. Quelle différence existe-t-il entre installer AD DS et promouvoir un DC ?**
> [!success]- Corrigé Q10
> Installer le rôle (`Install-WindowsFeature`) ajoute uniquement les fichiers et outils ; promouvoir un `DC` (`Install-ADDSForest`) crée ou rejoint la forêt/domaine et construit la base d'annuaire.

- [ ] **Q11. Pourquoi `nslookup ad.ascencia.test` peut-il échouer avant la séance 2 ?**
> [!success]- Corrigé Q11
> La zone DNS du domaine n'existe pas encore avant la promotion du contrôleur de domaine : cet échec en séance 1 est normal et attendu.

- [ ] **Q12. Quelle différence faites-vous entre une panne ICMP et une panne TCP ?**
> [!success]- Corrigé Q12
> `ICMP` (`ping`) et `TCP` (`Test-NetConnection -Port`) relèvent de règles/pare-feu et services distincts : un ping bloqué n'implique pas que les ports `TCP` soient fermés, et un ping réussi ne prouve pas qu'un service applicatif écoute.

- [ ] **Q13. Quelle commande affiche la configuration IP et DNS d'un serveur ?**
> [!success]- Corrigé Q13
> `Get-NetIPConfiguration` (à compléter si besoin avec `Get-DnsClientServerAddress` ou `ipconfig /all`).

- [ ] **Q14. À quoi sert `Get-WindowsFeature` et que vérifie son attribut `InstallState` ?**
> [!success]- Corrigé Q14
> Elle liste les rôles/fonctionnalités et leur état ; `InstallState = Installed` confirme la présence effective du composant sur le serveur.

- [ ] **Q15. Quelles preuves demanderiez-vous à un étudiant affirmant que le TP est réussi ?**
> [!success]- Corrigé Q15
> Captures des 2 VMs démarrées (GUI + Core, éditions/interfaces vérifiées), sorties réelles des commandes (`Get-NetIPConfiguration`, `Get-WindowsFeature`, `hostname`), preuve d'installation d'`AD DS` sans promotion prématurée, tests réseau sur réseau isolé et compte rendu factuel sans mot de passe en clair.

### Partie C — Mini-QCM d'Autoévaluation (8 questions) *(réf. §1.13.2 & §1.14.2, p. 16–18)*

- [ ] **1.** Un rôle Windows Server est : **A.** un outil visuel | **B.** un service principal d'infrastructure | **C.** une licence
- [ ] **2.** Server Core dispose : **A.** du bureau complet | **B.** d'aucune administration | **C.** de PowerShell et Sconfig
- [ ] **3.** Pour éviter un conflit d'adressage : **A.** les VMs partagent l'IP | **B.** chaque VM a une IP unique | **C.** on désactive DNS
- [ ] **4.** `192.168.10.20/24` est : **A.** sur le même sous-réseau que `192.168.10.10/24` | **B.** sur un autre sous-réseau | **C.** une adresse DNS publique
- [ ] **5.** `Install-WindowsFeature AD-Domain-Services` : **A.** crée directement le domaine | **B.** installe le rôle | **C.** désactive le pare-feu
- [ ] **6.** Avant promotion, le futur nom de domaine : **A.** doit nécessairement se résoudre | **B.** peut ne pas se résoudre | **C.** doit être public
- [ ] **7.** Une passerelle est requise : **A.** toujours | **B.** pour atteindre un autre réseau | **C.** seulement pour le nom de la VM
- [ ] **8.** `ncpa.cpl` sert à : **A.** gérer les interfaces réseau | **B.** créer les utilisateurs AD | **C.** configurer les GPO

> [!success]- Corrigé du Mini-QCM (1 à 8)
> **1 = B** • **2 = C** • **3 = B** • **4 = A** • **5 = B** • **6 = B** • **7 = B** • **8 = A**

### Partie D — Les 3 Études de Cas *(réf. §1.13.3–1.13.5 & §1.14.3, p. 16–18)*

- [ ] **Cas 1 — Choix d'architecture :** Une PME veut déployer authentification, serveur de fichiers et une application métier exigeant une interface locale ; les admins maîtrisent PowerShell. Proposez la répartition Core / GUI et justifiez (risques, DNS, maintenance).
> [!success]- Corrigé Cas 1
> - **Serveur Core** : services d'infrastructure (`AD DS + DNS` sur un `DC` dédié, et serveur de fichiers séparé) car administrables en PowerShell/à distance avec moins de composants graphiques à maintenir (sans toutefois dispenser du durcissement).
> - **Serveur GUI (`Desktop Experience`)** : isolé pour l'application métier exigeant une interface locale, afin de ne pas exposer le `DC` aux modifications applicatives.
> - **DNS & Maintenance** : le serveur GUI et les clients pointent vers le DNS interne pour localiser le `DC` (`SRV`). L'équipe exploite PowerShell/`RSAT` pour la reproductibilité (choix initial définitif sans conversion Core $\leftrightarrow$ GUI).

- [ ] **Cas 2 — Préparer le réseau :** Réseau interne `192.168.10.0/24` et 3 VMs. Dressez le tableau (nom, IP, masque, DNS cible, passerelle) et expliquez pourquoi le client doit utiliser le DNS de l'annuaire.
> [!success]- Corrigé Cas 2
> - `SRV-AD-01` : `192.168.10.10` / `255.255.255.0` / DNS `192.168.10.10` / aucune passerelle.
> - `SRV-CORE-01` : `192.168.10.20` / `255.255.255.0` / DNS `192.168.10.10` / aucune passerelle.
> - `PC-IT-01` : `192.168.10.30` / `255.255.255.0` / DNS `192.168.10.10` / aucune passerelle (réseau isolé sans routeur réel).
> - **Justification DNS** : les clients localisent le `DC` via les enregistrements `SRV` de la zone interne AD ; un DNS externe ignore le domaine interne et empêche jonction et authentification.

- [ ] **Cas 3 — Incident de mise en service :** `AD DS` affiche `Installed`, mais un étudiant prétend que le domaine `ad.ascencia.test` est actif. Quels contrôles exiger et pourquoi son affirmation est-elle infondée ?
> [!success]- Corrigé Cas 3
> `InstallState = Installed` prouve uniquement la copie des binaires (`Install-WindowsFeature`), pas la promotion (`Install-ADDSForest`). Il faut exiger : la preuve d'une **promotion réussie** (`Get-ADDomain` / `Get-ADForest`), des **services d'annuaire actifs** (`Netlogon`, `NTDS`, `DNS`) et une **zone DNS active** avec ses enregistrements `SRV` résolus (`Resolve-DnsName`).
