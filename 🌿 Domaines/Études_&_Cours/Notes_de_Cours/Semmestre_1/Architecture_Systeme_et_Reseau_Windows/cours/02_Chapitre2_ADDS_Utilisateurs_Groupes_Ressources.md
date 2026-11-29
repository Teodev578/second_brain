---
type: note-cours
created: 2026-11-29
matiere: "Architecture Système et Réseau Windows"
chapitre: "02 - Active Directory Domain Services : Gestion avancée des utilisateurs, groupes et ressources"
enseignant: "M. Marney Elom MENSAH"
tags:
  - etudes
  - cours
  - fiche-revision
  - windows-server
  - active-directory
  - agdlp
  - ntfs
  - smb
  - powershell
  - active-recall
parent: "[[MOC_Architecture_Systeme_et_Reseau_Windows]]"
---

# 📖 Chapitre 2 — Active Directory Domain Services (AD DS) : Utilisateurs, Groupes et Ressources

> ↖ [[MOC_Architecture_Systeme_et_Reseau_Windows|Hub du Module]] • 📄 [[Chapitre2_ADDS.pdf|Support PDF Chapitre 2]] • ⬅️ [[01_Chapitre1_Architecture_Installation_Configuration_Windows_Server|Chapitre 1 (Architecture)]] • ➡️ [[03_Chapitre3_DNS_DHCP_GPO_Integration_Clients|Chapitre 3 (DNS, DHCP, GPO)]]
> **Matière :** Architecture Systèmes et Windows (Master 1 – IT, ASCENCIA KEYCE) • **Enseignant :** M. Marney Elom MENSAH (RSSI et Responsable Infrastructure, Systèmes, Sécurité & Réseaux) • **Durée :** 4 h (réf. p. 1–3)

> [!abstract] Sommaire officiel du Chapitre 2 *(réf. p. 2)*
> 1. Objectifs du chapitre et organisation des 4 heures *(§1.1–1.3, p. 3)*
> 2. Module 1 : Rôle d'Active Directory et architecture logique *(§2.1–2.4, p. 4–5)*
> 3. Module 2 : Structure logique, utilisateurs et groupes *(§3.1–3.4, p. 6–7)*
> 4. Module 3 : Modèle AGDLP et sécurisation des ressources *(§4.1–4.5, p. 8–9)*
> 5. Module 4 : Déploiement d'ADDS en mode GUI et Core *(§5.1–5.4, p. 10–11)*
> 6. Module 5 : Automatisation PowerShell et laboratoire complet *(§6.1–6.7, p. 12–14)*
> 7. Annexes A & B : Référence des cmdlets PowerShell et Glossaire *(p. 16–17)*
> 8. Module 6 : Révision et évaluation — Exercices et cas pratique corrigés *(§7.1–7.3 & Annexe C, p. 15 & 18)*

---

## 1. Objectifs du chapitre et organisation des 4 heures *(réf. §1.1–1.3, p. 3)*

### 1.1. Présentation et objectifs d'apprentissage *(réf. §1.1–1.2, p. 3)*
Ce chapitre traite d'**`AD DS`** (*Active Directory Domain Services* — service d'annuaire constituant le cœur d'un SI Windows Server, réf. Annexe B p. 17). L'objectif n'est pas de savoir cliquer dans une console, mais de concevoir une architecture robuste, évolutive et maintenable permettant de :
- Déployer `AD DS` en mode graphique (`GUI`) et en mode `Core`, puis promouvoir un serveur en **contrôleur de domaine** (`DC`, *Domain Controller* — serveur hébergeant une copie de l'annuaire et authentifiant les utilisateurs, réf. Annexe B p. 17).
- Structurer le domaine avec des **unités d'organisation** (`OU`, *Organizational Unit*, réf. Annexe B p. 17) alignées sur l'entreprise.
- Gérer utilisateurs et groupes selon le **modèle `AGDLP`** (*Accounts $\to$ Global Groups $\to$ Domain Local Groups $\to$ Permissions*, réf. §4.1 p. 8 & Annexe B p. 17).
- Sécuriser les ressources en combinant permissions **`NTFS`** (*New Technology File System* — permissions locales sur fichiers/dossiers, réf. Annexe B p. 17) et permissions de partage **`SMB`** (*Server Message Block* — protocole de partage réseau, réf. Annexe B p. 17).
- Automatiser l'administration en **`PowerShell`** et vérifier la configuration.

### 1.2. Répartition des 4 heures et fil conducteur *(réf. §1.3, p. 3)*
*(Remarque : le tableau officiel `§1.3` p. 3 annonce un total de 4 h ; certains en-têtes internes des modules 1 à 6 affichent des durées indicatives cumulées issues d'une maquette plus large — retenir la progression logique des 6 modules.)*

| Module | Contenu | Mode *(réf. §1.3, p. 3)* |
| :---: | :--- | :---: |
| **1** | Rôle d'`AD DS` et architecture logique (forêt, arbre, domaine, `OU`, objets) | Cours |
| **2** | Structure logique : `OU`, utilisateurs, groupes et leurs portées | Cours et TP |
| **3** | Modèle `AGDLP`, permissions `NTFS` et `SMB` | Cours et TP |
| **4** | Déploiement d'`AD DS` en `GUI` et en `Core` | TP |
| **5** | Automatisation `PowerShell` et laboratoire complet | TP |
| **6** | Révision, exercices et évaluation | Exercices |

- **Fil conducteur du chapitre** *(réf. §1.3, p. 3)* : tout le chapitre construit étape par étape le domaine fictif **`cpstogo.local`** (successeur pédagogique d'`ad.ascencia.test` envisagé en Chapitre 1) : forêt $\to$ `OU` $\to$ comptes $\to$ groupes $\to$ partages $\to$ vérifications.

---

## 2. Module 1 : Rôle d'Active Directory et architecture logique *(réf. §2.1–2.4, p. 4–5)*

### 2.1. Les cinq fonctions critiques d'ADDS *(réf. §2.1, p. 4)*

| Fonction | Apport architectural *(réf. §2.1, p. 4)* |
| :--- | :--- |
| **Centralisation de l'identité** | Identité unique reconnue par tout le domaine ; authentification notamment via **Kerberos** (protocole à tickets, port `88`). |
| **Sécurité unifiée** | Droits d'accès gérés de façon cohérente depuis un point unique (au lieu d'être recréés sur chaque serveur). |
| **Gestion centralisée des postes et serveurs** | Chaque machine est un objet de l'annuaire, administrable à grande échelle. |
| **Conformité par `GPO`** | Les stratégies de groupe (*Group Policy Objects*, réf. Annexe B p. 17) appliquent des paramètres uniformes aux objets ciblés. |
| **Structuration logique et contrôle des accès** | Organisation hiérarchique des ressources et contrôle fin de « qui accède à quoi ». |

### 2.2. Architecture logique d'Active Directory *(réf. §2.2, p. 4)*
Les niveaux logiques s'emboîtent ainsi :

| Niveau | Définition | Exemple du chapitre *(réf. §2.2, p. 4)* |
| :--- | :--- | :--- |
| **Forêt (`Forest`)** | Niveau le plus élevé ; contient un ou plusieurs domaines partageant le même **schéma AD**. **Véritable frontière de sécurité ultime.** | Forêt `cpstogo.local` |
| **Arbre (`Tree`)** | Ensemble de domaines partageant un **espace de noms DNS contigu** en hiérarchie logique. | `cpstogo.local` et `filiale.cpstogo.local` |
| **Domaine (`Domain`)** | Unité administrative et de sécurité fondamentale, dotée de son propre nom DNS. | `cpstogo.local` |
| **Unité d'organisation (`OU`)** | Conteneur structurant les objets et recevant des `GPO` ciblées et la délégation d'administration. | `OU Utilisateurs`, `OU Machines` |
| **Objets AD** | Éléments finaux : utilisateurs (identité humaine), ordinateurs (identité machine), groupes, contacts. | `user1`, `PC-FINANCE-01`, `GG-IT` |

> [!warning] Piège classique : `OU` $\neq$ Frontière de sécurité *(réf. §2.2, p. 4)*
> Une **`OU`** est un simple **conteneur d'administration** (pour ranger, déléguer et lier des `GPO`), **pas** un périmètre de sécurité. La frontière de sécurité réelle d'Active Directory est la **forêt**.

### 2.3. GUI et Core : deux approches complémentaires *(réf. §2.3, p. 5)*

| Critère | Windows Server `GUI` (`Desktop Experience`) | Windows Server `Core` *(réf. §2.3, p. 5)* |
| :--- | :--- | :--- |
| **Interface** | Graphique complète (`MMC`, assistants, console **`ADUC`** = *Active Directory Users and Computers*, `dsa.msc`) | Aucune interface graphique ; administration par **`PowerShell`** |
| **Apprentissage** | Facilité par les assistants et menus | Exige la maîtrise des cmdlets |
| **Ressources** | Consommation plus élevée | Environ 40 % de ressources en moins selon le support (valeur indicative — *cf. nuance Chap. 1 §1.2.2 : dépend du rôle et de la charge*) |
| **Surface d'attaque** | Plus large | Réduite (moins de vulnérabilités potentielles) |
| **Usage recommandé** | Apprentissage, tâches ponctuelles | **Production**, automatisation, reproductibilité |

---

## 3. Module 2 : Structure logique, utilisateurs et groupes *(réf. §3.1–3.4, p. 6–7)*

### 3.1. Les unités d'organisation (`OU`) : socle de la gouvernance *(réf. §3.1, p. 6)*
Une `OU` sert à regrouper les objets par logique métier, cibler des `GPO` et déléguer l'administration par service. **Règle d'exploitation** : les conteneurs intégrés par défaut **`Users`** et **`Computers`** ne doivent **jamais** servir en exploitation (ce ne sont pas des `OU` : impossible d'y lier des `GPO` ou de déléguer proprement, réf. §3.1 p. 6 & Annexe C ex. 8 p. 18).

```text
cpstogo.local                               (Domaine racine)
├── Utilisateurs                            (OU personnes)
│   ├── Direction / IT / RH / Finance / Stagiaires
├── Machines                                (OU équipements)
│   ├── Workstations / Servers
└── Groupes                                 (OU groupes AGDLP)
    ├── Globaux                             (GG-*)
    └── Locaux                              (DL-*)
```

### 3.2. Les utilisateurs Active Directory et leurs 4 attributs clés *(réf. §3.2, p. 6–7)*

| Attribut | Rôle technique | Exemple *(réf. §3.2, p. 6)* |
| :--- | :--- | :--- |
| **`sAMAccountName`** | Nom court de connexion locale, compatible anciens systèmes (réf. Annexe B p. 17) | `user1`, `jdupont` |
| **`userPrincipalName` (`UPN`)** | Identifiant de connexion au format courriel pour l'authentification moderne (réf. Annexe B p. 17) | `user1@cpstogo.local` |
| **`SID`** (*Security Identifier*) | Identifiant de sécurité **unique et immuable** généré à la création ; utilisé en interne pour **toutes** les décisions de sécurité (réf. Annexe B p. 17) | `S-1-5-21-...-1104` |
| **`memberOf`** | Liste des groupes dont le compte est membre (détermine les permissions effectives) | `CN=GG-IT,OU=Globaux,...` |

> [!important] Conséquence critique de l'immuabilité du `SID` *(réf. §3.2, p. 6)*
> Un compte renommé **conserve** ses droits car son `SID` ne change jamais. À l'inverse, un compte **supprimé puis recréé avec le même nom** reçoit un nouveau `SID` et **ne récupère pas** les droits de l'ancien compte. *(Pour les nouveaux arrivants/stagiaires, activer « Changer le mot de passe à la prochaine connexion », réf. §3.2 p. 6–7.)*

### 3.3. Les groupes : types, portées et convention de nommage *(réf. §3.3, p. 7)*
Un groupe est défini par deux axes :
1. **Type de groupe** *(§3.3, p. 7)* :
   - **Sécurité (`Security`)** : reçoit des permissions sur les ressources (fichiers, dossiers, applications). Usage principal.
   - **Distribution (`Distribution`)** : sert **uniquement** aux listes de diffusion courriel (ne peut recevoir aucune permission).
2. **Portée (`Scope`)** *(§3.3, p. 7)* :

| Portée | Membres possibles | Usage typique | Particularité *(réf. §3.3, p. 7)* |
| :--- | :--- | :--- | :--- |
| **`Global`** (préfixe **`GG-`**) | Comptes et groupes globaux du **même domaine** | Regrouper des **personnes / services** (`GG-IT`, `GG-Finance`) | Peut être imbriqué dans un groupe Domain Local |
| **`Domain Local`** (préfixe **`DL-`**) | Comptes, groupes globaux, universels et locaux du même domaine | Recevoir les **permissions** `NTFS` et `SMB` sur une ressource (`DL-FINANCE`) | Donne les droits sur les ressources du domaine où il est défini |
| **`Universal`** | Comptes et groupes de **toute la forêt** | Environnements **multidomaines** | Répliqué dans le **Catalogue Global** (*Global Catalog*) $\to$ utiliser avec parcimonie |

---

## 4. Module 3 : Modèle AGDLP et sécurisation des ressources *(réf. §4.1–4.5, p. 8–9)*

### 4.1. Le modèle AGDLP *(réf. §4.1, p. 8)*
Chaîne officielle Microsoft :
**`A`** (*Accounts* — comptes utilisateurs) $\to$ **`G`** (*Global Groups* — `GG-Service`, regroupent les personnes) $\to$ **`DL`** (*Domain Local Groups* — `DL-Ressource`, liés à une ressource précise) $\to$ **`P`** (*Permissions* — accordées **uniquement** aux `DL-`).

- **Pourquoi `AGDLP` est indispensable** *(§4.1, p. 8)* : sépare la question « *qui appartient au service ?* » (`GG-`) de « *qui accède à la ressource ?* » (`DL-`). Lors d'une mutation interne, on change uniquement le `GG-` du compte sans jamais retoucher les `ACL` des serveurs de fichiers.
- **Règle d'or** : ne jamais attribuer de permissions directement à un compte utilisateur ou à un groupe `GG-`.

### 4.2. Permissions NTFS vs Permissions de partage SMB *(réf. §4.2–4.3, p. 8–9)*
- **Permissions `NTFS`** *(§4.2, p. 8)* : gérées localement sur le système de fichiers ; s'appliquent en accès **local ET réseau** (source de vérité) :
  `Full Control` (contrôle total, dont modification des permissions), `Modify` (lecture, écriture, suppression), `Read & Execute` (lecture + exécution de programmes), `List Folder Contents` (contenu du dossier), `Read` (lecture seule), `Write` (création de fichiers/dossiers).
- **Permissions de partage `SMB`** *(§4.3, p. 9)* : s'appliquent **uniquement lors d'un accès réseau** (ne protègent pas un accès local) :
  `Full Control`, `Change` (lecture + modification), `Read` (lecture seule).

### 4.3. Calcul des permissions effectives et règle d'or Microsoft *(réf. §4.4, p. 9)*
- **En accès réseau** : Windows évalue les permissions `SMB` et `NTFS` et applique **la plus restrictive des deux** (ex. `Change` en `SMB` $\cap$ `Read` en `NTFS` = **`Read`** ; inversement, `Read` en `SMB` bloque `Modify` en `NTFS`).
- **En accès local** : seules les permissions **`NTFS`** s'appliquent.
- **Règle d'or Microsoft** *(§4.4, p. 9)* : accorder des permissions **larges sur le partage `SMB`** (`Full Control` pour les administrateurs, `Change` pour un groupe autorisé ou *Tout le monde* authentifié selon le besoin), puis gérer la **granularité fine via `NTFS`** (source unique de vérité).

---

## 5. Module 4 : Déploiement d'ADDS en mode GUI et Core *(réf. §5.1–5.4, p. 10–11)*

### 5.1. Prérequis et déploiement en mode GUI *(réf. §5.1–5.2, p. 10)*
- **Prérequis** *(§5.1, p. 10)* : VM avec IP statique, nom d'hôte clair, droits admin et **adresse DNS pointant sur elle-même** (`192.168.10.10` sur `SRV-AD-01` ; le rôle DNS est installé pendant la promotion).
- **5 étapes en `GUI`** *(§5.2, p. 10)* : (1) Ouvrir `Server Manager` $\to$ (2) `Add Roles and Features` : `Active Directory Domain Services` $\to$ (3) Installer rôle + outils $\to$ (4) Cliquer sur **`Promote this server to a domain controller`** $\to$ (5) Configurer : choisir **`Add a new forest`** (`cpstogo.local`), niveau fonctionnel, mot de passe **`DSRM`** (*Directory Services Restore Mode* — mode de restauration hors ligne de l'annuaire, réf. Annexe B p. 17), nom **`NetBIOS`** (`CPSTOGO`, nom court compatible anciens systèmes), chemins base/`NTDS`, journaux et **`SYSVOL`** (dossier partagé du domaine), puis lancer la promotion (redémarrage automatique).

### 5.2. Déploiement en mode Core (PowerShell) *(réf. §5.3, p. 10–11)*
Méthode privilégiée en production pour la reproductibilité :

```powershell
# 1. Installation du rôle AD DS avec ses outils d'administration (réf. §5.3, p. 10)
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools

# 2. Saisie sécurisée du mot de passe DSRM (jamais en clair dans un script !)
$dsrm = Read-Host "Mot de passe DSRM" -AsSecureString

# 3. Création de la forêt cpstogo.local et promotion en DC (avec DNS intégré)
Install-ADDSForest -DomainName "cpstogo.local" -DomainNetbiosName "CPSTOGO" `
  -InstallDns -SafeModeAdministratorPassword $dsrm -Force

# 4. Vérification après redémarrage (réf. §5.3, p. 11)
Get-ADDomain
```

> [!warning] Correction de sécurité par rapport aux diapositives *(réf. §5.3, p. 10–11)*
> Le support visuel de séance affichait parfois le mot de passe `DSRM` en clair dans la commande, pratique **à proscrire** (exposition dans l'historique PowerShell et les scripts). Toujours passer par `Read-Host -AsSecureString` (ou variable sécurisée).

---

## 6. Module 5 : Automatisation PowerShell et laboratoire complet *(réf. §6.1–6.7, p. 12–14)*

*(Prérequis : DC `cpstogo.local` actif, console PowerShell élevée, réf. §6.1 p. 12.)*

### 6.1. Création ordonnée des OU (`Étape 2`) *(réf. §6.2, p. 12)*
Une sous-OU ne peut être créée que si son conteneur parent existe déjà :

```powershell
# OU de premier niveau
New-ADOrganizationalUnit -Name "Utilisateurs" -Path "DC=cpstogo,DC=local"
New-ADOrganizationalUnit -Name "Machines"     -Path "DC=cpstogo,DC=local"
New-ADOrganizationalUnit -Name "Groupes"      -Path "DC=cpstogo,DC=local"

# Sous-OU Machines et Groupes
New-ADOrganizationalUnit -Name "Workstations" -Path "OU=Machines,DC=cpstogo,DC=local"
New-ADOrganizationalUnit -Name "Servers"      -Path "OU=Machines,DC=cpstogo,DC=local"
New-ADOrganizationalUnit -Name "Globaux"      -Path "OU=Groupes,DC=cpstogo,DC=local"
New-ADOrganizationalUnit -Name "Locaux"       -Path "OU=Groupes,DC=cpstogo,DC=local"

# Sous-OU métiers dans Utilisateurs
$Departements = "Direction","IT","RH","Finance","Stagiaires"
foreach ($dep in $Departements) {
    New-ADOrganizationalUnit -Name $dep -Path "OU=Utilisateurs,DC=cpstogo,DC=local"
}
Get-ADOrganizationalUnit -Filter * | Select-Object Name, DistinguishedName
```

### 6.2. Création des groupes AGDLP (`Étape 3`) *(réf. §6.3, p. 12–13)*

```powershell
foreach ($svc in "IT","Finance","RH") {
    New-ADGroup -Name "GG-$svc" -GroupScope Global -GroupCategory Security `
      -Path "OU=Globaux,OU=Groupes,DC=cpstogo,DC=local"
}
foreach ($res in "FINANCE","RH","COMMUN") {
    New-ADGroup -Name "DL-$res" -GroupScope DomainLocal -GroupCategory Security `
      -Path "OU=Locaux,OU=Groupes,DC=cpstogo,DC=local"
}
Add-ADGroupMember -Identity "DL-FINANCE" -Members "GG-Finance"
Add-ADGroupMember -Identity "DL-RH"      -Members "GG-RH"
```

### 6.3. Création automatisée de 30 utilisateurs (`Étape 4`) *(réf. §6.4, p. 13)*

```powershell
$password = ConvertTo-SecureString "Password2025!" -AsPlainText -Force
1..30 | ForEach-Object {
    New-ADUser -Name "User$_ CPSTOGO" `
      -SamAccountName "user$_" `
      -UserPrincipalName "user$_@cpstogo.local" `
      -AccountPassword $password `
      -Enabled $true `
      -Path "OU=Stagiaires,OU=Utilisateurs,DC=cpstogo,DC=local" `
      -ChangePasswordAtLogon $true
}
Add-ADGroupMember -Identity "GG-IT"      -Members "user1","user2","user3"
Add-ADGroupMember -Identity "GG-Finance" -Members "user4","user5","user6"
```

*(Paramètres clés : `-Name` = nom affiché, `-SamAccountName` = identifiant court, `-UserPrincipalName` = format courriel, `-AccountPassword` = `SecureString`, `-Enabled` = active le compte, `-Path` = OU cible, `-ChangePasswordAtLogon` = force le changement à la 1re connexion, réf. §6.4 p. 13.)*

### 6.4. Partage sécurisé en 3 couches (`Étape 5`) *(réf. §6.5, p. 13–14)*
> [!warning] Correction par rapport au support de séance *(réf. §6.5, p. 13)*
> Les diapositives plaçaient parfois des groupes `GG-` directement dans les permissions `SMB`/`NTFS`. Cela viole `AGDLP` : **seuls les groupes `DL-` reçoivent les permissions sur la ressource** (`GG` = personnes, `DL` = droits).

```powershell
# Couche 1 : Dossier physique
New-Item -Path "D:\Partages\Finance" -ItemType Directory

# Couche 2 : Partage SMB large (SIDs universels indépendants de la langue OS :
# *S-1-5-32-544 = Administrateurs ; *S-1-1-0 = Tout le monde)
New-SmbShare -Name "Finance" -Path "D:\Partages\Finance" `
  -FullAccess "*S-1-5-32-544" -ChangeAccess "*S-1-1-0"

# Couche 3 : Permissions NTFS granulaires sur le groupe DL-FINANCE
# /inheritance:r supprime l'héritage parent ; *S-1-5-18 = SYSTEM (indispensable pour Windows !)
# (OI) = Object Inherit (fichiers) ; (CI) = Container Inherit (sous-dossiers) ; F = Full Control ; M = Modify
icacls "D:\Partages\Finance" /inheritance:r
icacls "D:\Partages\Finance" /grant "*S-1-5-32-544:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" `
  "CPSTOGO\DL-FINANCE:(OI)(CI)M"
```

*(Accès réseau par chemin **`UNC`**, *Universal Naming Convention*, de la forme `\\NomServeur\Finance`, réf. §6.5 p. 14 & Annexe B p. 17.)*

### 6.5. Vérifications et contrôle qualité (`Étape 6`) *(réf. §6.6, p. 14)*

```powershell
Get-ADUser -Filter * -SearchBase "OU=Stagiaires,OU=Utilisateurs,DC=cpstogo,DC=local" | Select-Object Name, SamAccountName, Enabled
Get-ADUser -Identity "user1" -Properties MemberOf | Select-Object -ExpandProperty MemberOf
Get-ADGroup -Filter * | Select-Object Name, GroupScope, GroupCategory
Get-ADGroupMember -Identity "DL-FINANCE" | Select-Object Name, SamAccountName
Get-SmbShare | Select-Object Name, Path
Get-SmbShareAccess -Name "Finance"
icacls "D:\Partages\Finance"
Get-Acl "D:\Partages\Finance" | Format-List
Test-Path "\\localhost\Finance"
```

**Règle de validation** *(§6.6, p. 14)* : toujours tester l'accès effectif avec un **compte utilisateur standard** (un test réussi sous compte Administrateur ne prouve rien sur les droits réels des utilisateurs).

---

## 7. Annexes A & B : Référence des cmdlets PowerShell et Glossaire *(réf. p. 16–17)*

### 7.1. Annexe A : Cmdlets et outils du Chapitre 2 *(réf. p. 16)*

| Commande / Outil | Usage *(réf. Annexe A, p. 16)* |
| :--- | :--- |
| `Install-WindowsFeature` | Installe un rôle ou une fonctionnalité Windows Server |
| `Install-ADDSForest` | Crée une nouvelle forêt et promeut le serveur en `DC` |
| `Get-ADDomain` | Affiche les informations du domaine |
| `New-ADOrganizationalUnit` / `Get-ADOrganizationalUnit` | Crée / liste les unités d'organisation (`OU`) |
| `New-ADUser` / `Get-ADUser` | Crée / recherche et affiche des comptes utilisateurs |
| `New-ADGroup` | Crée un groupe avec sa portée (`-GroupScope`) et son type (`-GroupCategory`) |
| `Add-ADGroupMember` / `Get-ADGroupMember` | Ajoute / liste les membres d'un groupe |
| `New-SmbShare` / `Get-SmbShare` / `Get-SmbShareAccess` | Crée / liste les partages `SMB` et leurs permissions |
| `icacls` | Lit et modifie les permissions `NTFS` en ligne de commande |
| `Get-Acl` | Affiche la liste de contrôle d'accès (`ACL`) d'un objet |
| `Test-Path` | Vérifie l'existence d'un chemin local ou réseau (`UNC`) |

### 7.2. Annexe B : Lexique complet du Chapitre 2 *(réf. p. 17)*
- **`AD DS`** : *Active Directory Domain Services*, service d'annuaire de Windows Server.
- **`AGDLP`** : *Accounts, Global groups, Domain Local groups, Permissions* (modèle Microsoft).
- **`Contrôleur de domaine (DC)`** : serveur hébergeant une copie de l'annuaire et authentifiant les utilisateurs.
- **`Core`** : installation sans interface graphique, administrée en PowerShell.
- **`DSRM`** : *Directory Services Restore Mode*, mode de restauration de l'annuaire protégé par mot de passe.
- **`Forêt`** : niveau le plus élevé d'Active Directory, véritable frontière de sécurité.
- **`GPO`** : *Group Policy Object*, stratégie de groupe appliquée aux objets ciblés.
- **`GUI`** : installation avec interface graphique complète.
- **`NTFS`** : système de fichiers Windows portant les permissions locales (et effectives).
- **`OU`** : unité d'organisation, conteneur d'administration et de liaison de `GPO`.
- **`SID`** : *Security Identifier*, identifiant de sécurité unique et immuable d'un objet.
- **`SMB`** : *Server Message Block*, protocole de partage de fichiers et d'imprimantes en réseau.
- **`UNC`** : *Universal Naming Convention*, chemin réseau de la forme `\\serveur\partage`.
- **`UPN`** : *User Principal Name*, identifiant de connexion au format courriel (`user@domaine`).
- **`sAMAccountName`** : nom court de connexion compatible anciens systèmes.

---

## 8. Module 6 : Révision et évaluation — Exercices et cas pratique corrigés *(réf. §2.4–6.7, §7.1–7.3 & Annexe C, p. 5–18)*

> **Mode d'emploi :** Répondre avec ses propres mots et en justifiant sans déplier le corrigé, puis comparer.

### Partie A — Questions de compréhension des Modules 1 à 5 *(réf. §2.4, §3.4, §4.5, §5.4, §6.7)*

- [ ] **M1.1 — Pourquoi une forêt constitue-t-elle la véritable frontière de sécurité d'Active Directory ?** *(réf. §2.4, p. 5)*
> [!success]- Corrigé M1.1
> Tous les domaines d'une même forêt partagent un **schéma AD** commun, des relations d'approbation transitives et des administrateurs de haut niveau (*Enterprise Admins* / *Schema Admins*) capables d'intervenir sur la forêt entière. À l'inverse, une `OU` ou un simple domaine dans une forêt ne forme pas une frontière étanche face à ces privilèges de forêt.

- [ ] **M1.2 — Dans quel cas créerait-on un second domaine dans une même forêt plutôt qu'une nouvelle forêt ?** *(réf. §2.4, p. 5)*
> [!success]- Corrigé M1.2
> On crée un second domaine dans la même forêt lorsqu'on veut un espace de noms DNS dédié ou une politique de sécurité/réplication de domaine séparée (ex. `filiale.cpstogo.local`) tout en acceptant un **schéma commun** et une **confiance mutuelle** dans la même frontière de sécurité. Si une isolation totale de sécurité ou de schéma est requise (entité distincte non fiable), il faut une nouvelle forêt.

- [ ] **M1.3 — Quels avantages un mode Core offre-t-il en production, et quelle contrainte impose-t-il ?** *(réf. §2.4, p. 5)*
> [!success]- Corrigé M1.3
> Avantages : surface d'attaque réduite (moins de composants graphiques/mises à jour), consommation matérielle moindre, administration scriptable et reproductible. Contrainte : absence de bureau local exigeant la maîtrise de `PowerShell` et des outils distants (`RSAT`).

- [ ] **M2.1 — Pourquoi le `SID` d'un utilisateur est-il plus fiable que son nom pour gérer les droits ?** *(réf. §3.4, p. 7)*
> [!success]- Corrigé M2.1
> Le `SID` est généré à la création et reste **immuable**, même si le compte est renommé. Les `ACL` Windows stockent des `SID` : un renommage conserve les droits, et une suppression suivie d'une recréation sous le même nom crée un autre `SID` qui n'hérite pas indûment des anciens accès.

- [ ] **M2.2 — Un groupe `Universal` peut-il recevoir des permissions sur un partage d'un autre domaine de la forêt ? Justifiez.** *(réf. §3.4, p. 7)*
> [!success]- Corrigé M2.2
> Techniquement un groupe `Universal` peut contenir des comptes/groupes de toute la forêt et être placé dans un `Domain Local` du domaine hébergeant la ressource. Toutefois, selon le modèle **`AGDLP`** recommandé, les permissions sur une ressource locale d'un domaine restent attribuées directement au groupe **`Domain Local`** (`DL-`) de ce domaine (le groupe `Universal` sert à consolider des `GG-` multi-domaines avant d'alimenter le `DL-`).

- [ ] **M2.3 — Quelle différence fonctionnelle sépare un groupe de sécurité d'un groupe de distribution ?** *(réf. §3.4, p. 7)*
> [!success]- Corrigé M2.3
> Un groupe de **sécurité** possède un `SID` et peut recevoir des permissions sur les ressources (`NTFS`/`SMB`, applications) et filtrer des `GPO` ; un groupe de **distribution** sert uniquement aux listes de diffusion messagerie et ne peut recevoir aucun droit d'accès.

- [ ] **M3.1 — Pourquoi un droit accordé en `NTFS` peut-il être inutilisable depuis le réseau ?** *(réf. §4.5, p. 9)*
> [!success]- Corrigé M3.1
> En accès réseau via `SMB`, la permission effective est **la plus restrictive** entre le partage `SMB` et `NTFS`. Si le partage `SMB` n'accorde que `Read` (ou refuse l'accès), l'utilisateur ne pourra pas modifier le fichier même s'il possède `Modify` ou `Full Control` en `NTFS`.

- [ ] **M3.2 — Un collaborateur passe du service Finance au service RH. Quelles modifications effectuer et lesquelles éviter ?** *(réf. §4.5, p. 9)*
> [!success]- Corrigé M3.2
> **À faire :** retirer l'utilisateur du groupe `GG-Finance`, l'ajouter à `GG-RH` (et déplacer son objet compte de `OU=Finance` vers `OU=RH`). **À éviter :** modifier les permissions `NTFS`/`SMB` sur les dossiers partagés ou les membres directs de `DL-FINANCE`/`DL-RH`.

- [ ] **M3.3 — Pourquoi accorde-t-on des permissions larges sur le partage `SMB` plutôt que sur les fichiers eux-mêmes ?** *(réf. §4.5, p. 9)*
> [!success]- Corrigé M3.3
> Pour conserver une **source unique de vérité** en `NTFS` (qui protège aussi bien l'accès local que réseau avec une granularité fine et l'héritage). Mettre des restrictions fines aux deux niveaux complique le diagnostic et les audits.

- [ ] **M4.1 — À quoi sert le mot de passe `DSRM` et pourquoi le conserver avec soin ?** *(réf. §5.4, p. 11)*
> [!success]- Corrigé M4.1
> `DSRM` (*Directory Services Restore Mode*) est le mot de passe du compte administrateur local de secours permettant de démarrer le `DC` hors ligne pour réparer ou restaurer la base `AD DS` en cas de sinistre. Sans lui, toute restauration d'annuaire sur ce `DC` est bloquée.

- [ ] **M4.2 — Quelle différence existe entre `-DomainNetbiosName` et `-DomainName` ?** *(réf. §5.4, p. 11)*
> [!success]- Corrigé M4.2
> `-DomainName` définit le nom DNS complet du domaine (`cpstogo.local`), tandis que `-DomainNetbiosName` définit le nom court plat compatible anciens systèmes et préfixes de connexion (`CPSTOGO`, ex. `CPSTOGO\user1`).

- [ ] **M4.3 — Pourquoi préférer PowerShell à la console graphique pour déployer plusieurs contrôleurs de domaine ?** *(réf. §5.4, p. 11)*
> [!success]- Corrigé M4.3
> PowerShell garantit la **reproductibilité** (mêmes paramètres exacts sur tous les `DC`), l'**automatisation** rapide et la **traçabilité** documentaire, sans erreurs de saisie manuelle dans un assistant.

- [ ] **M5.1 — Pourquoi crée-t-on les `OU` avant les utilisateurs et les groupes ?** *(réf. §6.7, p. 14)*
> [!success]- Corrigé M5.1
> Parce que les commandes `New-ADUser` et `New-ADGroup` prennent le paramètre `-Path` désignant le `DistinguishedName` de l'`OU` de destination : si le conteneur parent n'existe pas encore, la création échoue.

- [ ] **M5.2 — Dans l'étape 5, pourquoi retire-t-on l'héritage avec `icacls /inheritance:r` et quel risque cela comporte-t-il ?** *(réf. §6.7, p. 14)*
> [!success]- Corrigé M5.2
> `/inheritance:r` coupe l'héritage des `ACL` du dossier parent (`D:\Partages`) pour éviter qu'un groupe non autorisé (ex. `Utilisateurs` générique) hérite d'un accès indésirable. **Risque :** supprimer toutes les entrées existantes, y compris `Administrateurs` ou **`SYSTEM`** (`*S-1-5-18`) — il faut donc impérativement réaccorder ces deux comptes critiques immédiatement après.

- [ ] **M5.3 — Un membre de `GG-Finance` ne peut pas écrire dans le partage `Finance`. Donnez 3 pistes de diagnostic dans l'ordre.** *(réf. §6.7, p. 14)*
> [!success]- Corrigé M5.3
> 1. Vérifier l'**appartenance `AGDLP`** : l'utilisateur est-il dans `GG-Finance` (`Get-ADUser -Properties MemberOf`) et `GG-Finance` dans `DL-FINANCE` (`Get-ADGroupMember`), et l'utilisateur a-t-il rafraîchi son jeton Kerberos (reconnaissance des nouveaux groupes après reconnexion) ?
> 2. Vérifier les **permissions de partage `SMB`** (`Get-SmbShareAccess -Name "Finance"` : présence de `Change` ou `Full` sans `Deny`).
> 3. Vérifier les **permissions `NTFS`** (`icacls "D:\Partages\Finance"` : `CPSTOGO\DL-FINANCE` possède-t-il bien `(OI)(CI)M` ?).

---

### Partie B — Les 8 Exercices de révision officiels *(réf. §7.1 & Annexe C, p. 15 & 18)*

- [ ] **Ex. 1 :** Décrivez la hiérarchie forêt, arbre, domaine, `OU` et objet, avec un exemple concret pour chaque niveau.
> [!success]- Corrigé Ex. 1
> - **Forêt** : `cpstogo.local` (niveau le plus élevé, schéma commun, frontière de sécurité ultime).
> - **Arbre** : `cpstogo.local` et `filiale.cpstogo.local` (domaines partageant un espace DNS contigu).
> - **Domaine** : `cpstogo.local` (unité administrative et de sécurité avec son nom DNS).
> - **`OU`** : `Utilisateurs`, `Machines` (conteneurs pour `GPO` et délégation).
> - **Objet** : `user1`, `PC-FINANCE-01`, `GG-IT` (éléments finaux de l'annuaire).

- [ ] **Ex. 2 :** Comparez les modes `GUI` et `Core` selon quatre critères, puis justifiez le choix de `Core` pour un serveur de production.
> [!success]- Corrigé Ex. 2
> Critères : **interface** (graphique complète vs PowerShell), **apprentissage** (assistants visuels vs maîtrise des cmdlets), **ressources** (plus élevée vs moindre), **surface d'attaque** (plus large vs réduite). En production, `Core` est privilégié pour sa surface d'attaque réduite, son empreinte moindre et sa scriptabilité/reproductibilité.

- [ ] **Ex. 3 :** Expliquez pourquoi l'attribut `SID` est déterminant pour la sécurité alors que le nom d'un compte peut changer.
> [!success]- Corrigé Ex. 3
> Le `SID` est généré à la création et reste immuable, alors que le nom (`sAMAccountName` / `UPN`) peut être renommé. Comme Windows attache les `ACL` au `SID`, un renommage ne modifie pas les droits existants.

- [ ] **Ex. 4 :** Donnez la différence entre un groupe de sécurité et un groupe de distribution, puis entre les portées `Global` et `Domain Local`.
> [!success]- Corrigé Ex. 4
> - **Sécurité** : reçoit des permissions sur les ressources ; **Distribution** : listes d'e-mails uniquement.
> - **`Global`** : regroupe des personnes/comptes d'un domaine (`GG-`) ; **`Domain Local`** : reçoit les permissions sur les ressources du domaine où il est défini (`DL-`).

- [ ] **Ex. 5 :** Énoncez la chaîne `AGDLP` et expliquez ce que coûte, dans une infrastructure mal conçue, l'attribution directe de permissions aux utilisateurs.
> [!success]- Corrigé Ex. 5
> Chaîne : **Accounts $\to$ Global Groups $\to$ Domain Local Groups $\to$ Permissions**. Une attribution directe rend l'administration fragile et non auditable : chaque arrivée, départ ou mobilité oblige à modifier manuellement les `ACL` sur tous les serveurs de fichiers.

- [ ] **Ex. 6 :** Un partage `Finance` accorde `Change` en `SMB` et `Read` en `NTFS`. Quelle est la permission effective pour un membre de `DL-FINANCE` en réseau ? Et en accès local ?
> [!success]- Corrigé Ex. 6
> - **En réseau** : la plus restrictive entre `Change` (`SMB`) et `Read` (`NTFS`), donc **`Read` seul**.
> - **En local** : `SMB` ne s'applique pas, seule la permission `NTFS` **`Read`** s'applique.

- [ ] **Ex. 7 :** Écrivez en PowerShell la commande créant le groupe global `GG-Achats` dans l'`OU` `Globaux`, puis l'ajoutant au groupe `DL-COMMUN`.
> [!success]- Corrigé Ex. 7
> ```powershell
> New-ADGroup -Name "GG-Achats" -GroupScope Global -GroupCategory Security `
>   -Path "OU=Globaux,OU=Groupes,DC=cpstogo,DC=local"
> Add-ADGroupMember -Identity "DL-COMMUN" -Members "GG-Achats"
> ```

- [ ] **Ex. 8 :** Un étudiant propose de créer tous ses utilisateurs directement dans `Users` par défaut. Identifiez les inconvénients et proposez une correction.
> [!success]- Corrigé Ex. 8
> `Users` est un **conteneur intégré**, pas une `OU` : impossible d'y lier des `GPO` ou de déléguer par service, et tous les comptes sont mélangés sans logique métier. **Correction :** créer des sous-OU par service sous `OU=Utilisateurs,DC=cpstogo,DC=local` et y ranger/déplacer les comptes.

---

### Partie C — Cas pratique complet : Entreprise *Adiyo Trading* *(réf. §7.2 & Annexe C, p. 15 & 18)*

- [ ] **Cas pratique :** L'entreprise *Adiyo Trading* compte 3 services (*Direction*, *Comptabilité*, *Commercial*). Le service *Comptabilité* doit modifier le dossier « Comptes », la *Direction* doit uniquement le lire, et le *Commercial* ne doit pas y accéder. Un collaborateur de *Comptabilité* est muté au *Commercial* en cours d'année. Proposez : (1) l'arborescence des `OU` et groupes `AGDLP`, (2) les permissions `NTFS` et `SMB`, (3) la procédure de mobilité interne.
> [!success]- Corrigé du Cas Pratique (*Adiyo Trading*)
> 1. **Structure logique (`OU` & Groupes `AGDLP`) :**
>    - `OU Utilisateurs` : sous-OU `Direction`, `Comptabilité`, `Commercial`.
>    - Groupes globaux (`OU Globaux`) : `GG-Direction`, `GG-Compta`, `GG-Commercial`.
>    - Groupes Domain Local (`OU Locaux`) : `DL-COMPTES-MODIF` (contient `GG-Compta`) et `DL-COMPTES-LECTURE` (contient `GG-Direction`). Aucun lien pour `GG-Commercial`.
> 2. **Permissions (`SMB` + `NTFS`) :**
>    - **Partage `SMB` (`Comptes`) :** `Full Control` pour `Administrateurs` (`*S-1-5-32-544`), `Change` pour `Tout le monde` (`*S-1-1-0`) ou les groupes autorisés (règle d'or : large sur `SMB`).
>    - **Permissions `NTFS` (héritage désactivé `/inheritance:r`) :** `Administrateurs` (`F`), `SYSTEM` (`F`), **`DL-COMPTES-MODIF` en `Modify` (`M`)**, **`DL-COMPTES-LECTURE` en `Read` (`R` / `RX`)**, aucun droit pour `GG-Commercial`.
> 3. **Procédure de changement de service (sans toucher au serveur de fichiers) :**
>    - Retirer le compte de `GG-Compta` (`Remove-ADGroupMember`), l'ajouter à `GG-Commercial` (`Add-ADGroupMember`), et déplacer son objet compte de `OU=Comptabilité` vers `OU=Commercial` (`Move-ADObject`). À sa prochaine ouverture de session (renouvellement du jeton Kerberos), l'accès à « Comptes » disparaît automatiquement.
