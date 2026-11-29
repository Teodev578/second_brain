---
type: note-cours
created: 2026-11-29
matiere: "Architecture Système et Réseau Windows"
chapitre: "03 - Services réseau pour un domaine Windows : DNS, DHCP, GPO et intégration des postes clients"
enseignant: "M. Marney Elom MENSAH"
tags:
  - etudes
  - cours
  - fiche-revision
  - windows-server
  - dns
  - dhcp
  - gpo
  - active-directory
  - powershell
  - active-recall
parent: "[[MOC_Architecture_Systeme_et_Reseau_Windows]]"
---

# 📖 Chapitre 3 — DNS, DHCP, GPO et Intégration des Postes Clients

> ↖ [[MOC_Architecture_Systeme_et_Reseau_Windows|Hub du Module]] • 📄 [[Chapitre3_Services_DNS_DHCP_GPO.pdf|Support PDF Chapitre 3]] • ⬅️ [[02_Chapitre2_ADDS_Utilisateurs_Groupes_Ressources|Chapitre 2 (AD DS)]] • ➡️ [[04_Chapitre4_Securite_Hardening_Journalisation_Supervision|Chapitre 4 (Hardening & Supervision)]]
> **Matière :** Architecture Systèmes et Windows (Master 1 – IT, ASCENCIA KEYCE) • **Enseignant :** M. Marney Elom MENSAH (RSSI et Responsable Infrastructure, Systèmes, Sécurité & Réseaux) • **Durée :** 4 h (réf. p. 1–3)

> [!abstract] Sommaire officiel du Chapitre 3 *(réf. p. 2)*
> 1. Objectifs du chapitre et organisation des 4 heures *(§1.1–1.3, p. 3)*
> 2. Module 1 : Le triptyque DNS, DHCP, GPO *(20 min)* *(§2.1–2.3, p. 4)*
> 3. Module 2 : Le service DNS *(50 min)* *(§3.1–3.4, p. 5–6)*
> 4. Module 3 : Le service DHCP *(50 min)* *(§4.1–4.5, p. 7–8)*
> 5. Module 4 : Les stratégies de groupe (GPO) *(50 min)* *(§5.1–5.7, p. 9–10)*
> 6. Module 5 : Intégration des postes clients et vérifications *(40 min)* *(§6.1–6.6, p. 11–12)*
> 7. Annexes A & B : Référence des cmdlets PowerShell et Glossaire *(p. 14–15)*
> 8. Module 6 : Révision et évaluation *(30 min)* — Exercices et travail personnel corrigés *(§7.1–7.3 & Annexe C, p. 13 & 16)*

---

## 1. Objectifs du chapitre et organisation des 4 heures *(réf. §1.1–1.3, p. 3)*

### 1.1. Présentation et objectifs d'apprentissage *(réf. §1.1–1.2, p. 3)*
Un domaine Active Directory (`cpstogo.local`, issu du [[02_Chapitre2_ADDS_Utilisateurs_Groupes_Ressources|Chapitre 2]]) ne fonctionne pas seul : il passe d'un domaine « vide » à une infrastructure opérationnelle grâce à trois services indissociables (**`DNS`**, **`DHCP`**, **`GPO`**). À l'issue de ce chapitre, il faut savoir :
- Configurer une **zone `DNS` intégrée à Active Directory** (répliquée dans l'annuaire, réf. Annexe B p. 15) avec ses enregistrements **`A`**, **`PTR`**, **`CNAME`** et **`SRV`**.
- Déployer un service **`DHCP`** (*Dynamic Host Configuration Protocol* — distribution automatique des paramètres réseau, réf. Annexe B p. 15) avec un **`scope`** (plage d'adresses IP attribuables), des options réseau et des réservations, puis **l'autoriser dans Active Directory**.
- Créer, lier et contrôler une **`GPO`** (*Group Policy Object* — stratégie de groupe, réf. Annexe B p. 15) selon l'ordre **`LSDOU`** (*Local, Site, Domain, Organizational Unit*).
- Intégrer un poste client au domaine et vérifier la cohérence globale (`Resolve-DnsName`, `nltest`, `gpresult`).

### 1.2. Répartition des 4 heures et fil conducteur *(réf. §1.3, p. 3)*
La séance combine environ **1 h 30 de cours**, **2 h de TP guidés** et **30 min d'évaluation** en fin de séance (le cas pratique `§7.2` étant donné en travail personnel) :

| Module | Contenu | Durée | Mode *(réf. §1.3, p. 3)* |
| :---: | :--- | :---: | :---: |
| **1** | Rôle du triptyque `DNS`, `DHCP`, `GPO` et leurs dépendances | 20 min | Cours |
| **2** | Service `DNS` : zones, enregistrements, `GUI` et `Core` | 50 min | Cours et TP |
| **3** | Service `DHCP` : scope, options, réservations, autorisation | 50 min | Cours et TP |
| **4** | `GPO` : types, ordre `LSDOU`, création et liaison | 50 min | Cours et TP |
| **5** | Intégration des postes clients et vérifications | 40 min | TP |
| **6** | Révision, exercices et évaluation | 30 min | Exercices |

- **Fil conducteur du réseau de travail** *(réf. §1.3, p. 3)* : domaine **`cpstogo.local`**, contrôleur de domaine **`SRV-AD-01`** à **`192.168.10.10`**, passerelle **`192.168.10.1`**, plage `DHCP` **`192.168.10.50` à `192.168.10.150`**.

---

## 2. Module 1 : Le triptyque DNS, DHCP, GPO *(20 min)* *(réf. §2.1–2.3, p. 4)*

### 2.1. Trois piliers critiques et chaîne de dépendances *(réf. §2.1, p. 4)*
Chaîne causale à retenir : **sans `DHCP`**, un poste n'obtient pas d'adresse valide $\to$ **sans `DNS`**, il ne localise pas le `DC` $\to$ **sans `DC` joignable**, il n'authentifie pas et n'applique aucune **`GPO`**.

| Service | Rôle | Conséquence de son absence *(réf. §2.1, p. 4)* |
| :--- | :--- | :--- |
| **`DNS`** (*Domain Name System*) | Résolution des noms et localisation des services du domaine (réf. Annexe B p. 15) | Active Directory ne fonctionne plus : authentification, réplication et `GPO` échouent |
| **`DHCP`** (*Dynamic Host Configuration Protocol*) | Attribution automatique des IP et paramètres réseau | Les postes n'ont pas d'IP valide et ne peuvent pas rejoindre le domaine |
| **`GPO`** (*Group Policy Object*) | Gouvernance, sécurité et conformité des postes et utilisateurs | Aucune politique n'est appliquée (ni contrôle ni conformité) |

### 2.2. Pourquoi le DNS est au cœur d'Active Directory *(réf. §2.2, p. 4)*
Lors de la promotion `AD DS`, Windows crée automatiquement une **zone DNS intégrée à Active Directory** (stockée dans l'annuaire et répliquée entre `DC`, réf. Annexe B p. 15). Le `DNS` assure **cinq fonctions** :
1. Résoudre les noms internes (`SRV-AD-01.cpstogo.local` $\leftrightarrow$ `192.168.10.10`).
2. Localiser les `DC` via les enregistrements **`SRV`** (`LDAP`, `Kerberos`).
3. Permettre la jonction (intégration) des postes au domaine.
4. Supporter l'authentification **Kerberos** (résolution des cibles et services).
5. Servir de base à la réplication entre contrôleurs, notamment pour **`SYSVOL`** (dossier partagé contenant scripts et modèles de `GPO`, réf. Annexe B p. 15) répliqué par **`DFSR`** (*Distributed File System Replication*, réf. Annexe B p. 15).

> [!important] Point clé *(réf. §2.2, p. 4)*
> Un contrôleur de domaine doit utiliser le `DNS` pour **se localiser lui-même** : lors de sa promotion (Chap. 2), le rôle DNS est installé et son adresse `DNS` client pointe sur lui-même (`192.168.10.10`).

---

## 3. Module 2 : Le service DNS *(50 min)* *(réf. §3.1–3.4, p. 5–6)*

### 3.1. Les quatre types d'enregistrements DNS indispensables *(réf. §3.1, p. 5)*

| Type | Rôle | Exemple du chapitre *(réf. §3.1, p. 5 & Annexe B p. 15)* |
| :--- | :--- | :--- |
| **`A`** (*Address*) | Résolution directe : **nom d'hôte $\to$ adresse `IPv4`** | `SRV-AD-01` $\to$ `192.168.10.10` |
| **`PTR`** (*Pointer*) | Résolution inverse (*reverse lookup*) : **adresse IP $\to$ nom** (dans une zone inverse) | `10.10.168.192.in-addr.arpa` *(octets inversés + suffixe `in-addr.arpa`)* |
| **`CNAME`** (*Canonical Name*) | **Alias** pointant vers un autre nom canonique (évite de dupliquer les `A` si l'IP change) | `fileserver` $\to$ `SRV-FICHIERS` |
| **`SRV`** (*Service Locator*) | Localisation d'un service (protocole, port, priorité, cible) — **créés automatiquement par le `DC`** | `_ldap._tcp.dc._msdcs.cpstogo.local` et `_kerberos._tcp...` |

*(La résolution inverse est utile aux journaux et outils de diagnostic ; un enregistrement `PTR` doit obligatoirement résider dans la **zone de recherche inversée**, jamais dans la zone directe, réf. §3.1 & §3.4 p. 5–6.)*

### 3.2. Gestion DNS en GUI et Core + TP Étape 1 *(réf. §3.2–3.3, p. 5–6)*
- **En mode `GUI`** *(§3.2–3.3, p. 5)* : console **`dnsmgmt.msc`** $\to$ vérifier la zone directe `cpstogo.local` (intégrée AD), ajouter `testsrv` (`192.168.10.30`), créer la zone inversée `192.168.10.0/24`, inspecter les `SRV` dans le sous-dossier **`_msdcs`**.
- **En mode `Core` (`PowerShell`, module `DnsServer`)** *(§3.2–3.3, p. 5–6)* :

```powershell
# Enregistrement A pour SRV-FICHIERS et pour le TP testsrv (réf. §3.2–3.3, p. 5–6)
Add-DnsServerResourceRecordA -ZoneName "cpstogo.local" -Name "SRV-FICHIERS" -IPv4Address "192.168.10.20"
Add-DnsServerResourceRecordA -Name "testsrv" -IPv4Address "192.168.10.30" -ZoneName "cpstogo.local"

# Zone de recherche inversée pour 192.168.10.0/24 répliquée dans AD
Add-DnsServerPrimaryZone -NetworkId "192.168.10.0/24" -ReplicationScope "Domain"

# Vérifications et test de résolution directe
Get-DnsServerZone
Get-DnsServerResourceRecord -ZoneName "cpstogo.local" -RRType A
Resolve-DnsName testsrv.cpstogo.local
```

---

## 4. Module 3 : Le service DHCP *(50 min)* *(réf. §4.1–4.5, p. 7–8)*

### 4.1. Les quatre notions fondamentales et le processus DORA *(réf. §4.1, p. 7)*

| Notion | Définition | Exemple du chapitre *(réf. §4.1, p. 7 & Annexe B p. 15)* |
| :--- | :--- | :--- |
| **`Scope`** (étendue) | Plage d'adresses IP qu'un serveur DHCP peut distribuer | `192.168.10.50` à `192.168.10.150` (**101 adresses**) |
| **`Options`** | Paramètres réseau transmis au client en plus de l'IP | Passerelle, serveur DNS, suffixe DNS |
| **`Réservation`** | Adresse IP fixe attribuée par DHCP à une adresse **`MAC`** (*Media Access Control*) précise | Imprimante (`192.168.10.40`) ou équipement critique |
| **`Bail` (`lease`)** | Durée d'attribution d'une IP à un client ; **renouvelé à mi-parcours** (`50 %` du bail) | Explique pourquoi un poste ayant un bail actif survit temporairement à une panne DHCP |

**Séquence `DORA`** *(attribution d'un bail DHCP au démarrage, réf. §4.1 p. 7 & Annexe B p. 15)* :
1. **`D`iscover** : le client sans IP envoie une requête en **diffusion** (*broadcast*).
2. **`O`ffer** : le serveur DHCP propose une adresse et des paramètres.
3. **`R`equest** : le client confirme son choix d'offre.
4. **`A`cknowledge** : le serveur valide et enregistre le bail.

### 4.2. Les trois options DHCP essentielles *(réf. §4.2, p. 7)*

| Code | Nom | Rôle *(réf. §4.2, p. 7)* |
| :---: | :--- | :--- |
| **`003`** | `Router (Gateway)` | Passerelle par défaut (`192.168.10.1`) pour atteindre d'autres réseaux / Internet |
| **`006`** | `DNS Servers` | **Serveur DNS cible (`192.168.10.10`) — CRITIQUE** : si `006` pointe vers un DNS externe, le poste a une IP mais ne trouve jamais le `DC` |
| **`015`** | `DNS Domain Name` | Suffixe DNS (`cpstogo.local`) ajouté automatiquement aux requêtes courtes |

### 4.3. Installation, autorisation dans AD et TP Étape 2 *(réf. §4.3–4.4, p. 7–8)*
- **En mode `GUI`** *(§4.3, p. 7)* : console **`dhcpmgmt.msc`** $\to$ **autoriser le serveur dans AD** $\to$ `New Scope` $\to$ configurer options `003`/`006`/`015` $\to$ activer le scope.
- **Étape critique souvent oubliée** : un serveur DHCP membre d'un domaine **doit être autorisé dans Active Directory** (`Add-DhcpServerInDC`), sinon il refuse de distribuer des baux (protection contre les serveurs DHCP pirates, réf. §4.3 p. 7 & Annexe C ex. 8 p. 16).

```powershell
# 1. Installation du rôle DHCP (réf. §4.3, p. 7)
Install-WindowsFeature -Name DHCP -IncludeManagementTools

# 2. Autorisation OBLIGATOIRE du serveur DHCP dans Active Directory
Add-DhcpServerInDC -DnsName "SRV-AD-01.cpstogo.local" -IPAddress 192.168.10.10

# 3. Création du scope (101 adresses de .50 à .150) et configuration des options 006, 003, 015
Add-DhcpServerv4Scope -Name "CPSTOGO-LAN" -StartRange 192.168.10.50 -EndRange 192.168.10.150 -SubnetMask 255.255.255.0
Set-DhcpServerv4OptionValue -ScopeId 192.168.10.0 -DnsServer 192.168.10.10 -Router 192.168.10.1 -DnsDomain "cpstogo.local"

# 4. Réservation pour une imprimante et vérifications (§4.3–4.4, p. 8)
Add-DhcpServerv4Reservation -ScopeId 192.168.10.0 -IPAddress 192.168.10.40 -ClientId "00-15-5D-01-02-03" -Name "IMPRIMANTE-RH"
Get-DhcpServerv4Scope
Get-DhcpServerv4OptionValue -ScopeId 192.168.10.0
```

> [!warning] Corrections par rapport aux diapositives de séance *(réf. §4.3, p. 8)*
> 1. Les diapositives omettaient `-Name` sur `Install-WindowsFeature -Name DHCP`.
> 2. Les diapositives oubliaient l'**autorisation `Add-DhcpServerInDC`** (sans laquelle rien ne distribue).
> 3. Deux noms de scope apparaissaient (`LAN-CPSTOGO` puis `CPSTOGO-LAN`) : retenir **`CPSTOGO-LAN`**.

*(Sur un poste client, `ipconfig /all` vérifie l'IP obtenue, la passerelle `.1` et le DNS `.10`, réf. §4.4 p. 8.)*

---

## 5. Module 4 : Les stratégies de groupe (GPO) *(50 min)* *(réf. §5.1–5.7, p. 9–10)*

### 5.1. Rôle et types de configuration GPO *(réf. §5.1–5.2, p. 9)*
Une **`GPO`** (*Group Policy Object*) est un ensemble de paramètres liés à un **site**, un **domaine** ou une **`OU`** pour imposer une configuration uniforme (verrouillage, pare-feu, scripts, restrictions, durcissement).

| Type / Section | Portée | Exemples *(réf. §5.2, p. 9)* |
| :--- | :--- | :--- |
| **Configuration ordinateur** | S'applique à la **machine**, quel que soit l'utilisateur connecté | Verrouillage automatique, pare-feu, paramètres de sécurité locale |
| **Configuration utilisateur** | S'applique à l'**utilisateur**, sur n'importe quel poste du domaine | Accès au panneau de configuration, fond d'écran, redirection de dossiers |
| **Scripts** | Exécution au démarrage/arrêt machine ou ouverture/fermeture session | Script de connexion, mappage de lecteurs |
| **Restrictions de sécurité** | Durcissement (*hardening*) | Blocage supports USB, désactivation de fonctions |

### 5.2. Ordre d'application LSDOU et mécanismes de contrôle *(réf. §5.3, p. 9)*
Les GPO s'appliquent dans l'ordre fixe **`LSDOU`** :
**`L`** (*Local*, stratégie locale) $\to$ **`S`** (*Site*) $\to$ **`D`** (*Domain*) $\to$ **`OU`** (*Organizational Unit*, de la parente vers la sous-OU).
- **Règle de résolution des conflits** *(§5.3, p. 9)* : la **dernière GPO appliquée l'emporte** (celle liée **le plus près de l'objet**). Une GPO sur `OU=Workstations` prime donc sur une GPO liée à la racine du domaine.
- **Mécanismes d'exception / ciblage** *(§5.3, p. 9)* :
  - **`Enforced` (*Appliqué*)** : empêche une OU enfant d'écraser ou bloquer cette GPO.
  - **`Block Inheritance` (*Bloquer l'héritage*)** : empêche les GPO des niveaux supérieurs d'atteindre une OU (sauf celles marquées *Enforced*).
  - **Filtrage de sécurité** (*Security Filtering*) : restreint l'application d'une GPO à un groupe précis (ex. `GG-IT`) ou exclut un groupe via l'autorisation *Refuser l'application*.
  - **Filtrage `WMI`** (*Windows Management Instrumentation*) : cible selon des caractéristiques matérielles/OS (ex. version de Windows).

### 5.3. Gestion GUI / PowerShell et TP Étape 3 *(réf. §5.4–5.6, p. 9–10)*
- **Console `gpmc.msc`** (*Group Policy Management Console*) : *Create GPO*, *Edit*, *Link to an existing GPO*, **`GPO Modeling`** (simulation) et **`GPO Results`** (résultat réel appliqué).
- **Attention (`§5.4`, p. 10)** : `New-GPO` crée une **GPO vide** sans aucun effet tant qu'on n'y a pas défini de paramètres (via l'éditeur ou `Set-GPRegistryValue`).

```powershell
# Lister, créer et lier la GPO Secure-Workstations à l'OU Workstations (réf. §5.4–5.6, p. 9–10)
Get-GPO -All | Select-Object DisplayName, GpoStatus
New-GPO -Name "Secure-Workstations"
New-GPLink -Name "Secure-Workstations" -Target "OU=Workstations,DC=cpstogo,DC=local"
Get-GPInheritance -Target "OU=Workstations,DC=cpstogo,DC=local"

# Configurer un paramètre : interdire l'accès au Panneau de configuration (Configuration utilisateur)
Set-GPRegistryValue -Name "Secure-Workstations" `
  -Key "HKCU\Software\Microsoft\Windows\CurrentVersion\Policies\Explorer" `
  -ValueName "NoControlPanel" -Type DWord -Value 1
```

---

## 6. Module 5 : Intégration des postes clients et vérifications *(40 min)* *(réf. §6.1–6.6, p. 11–12)*

### 6.1. Les trois prérequis d'intégration au domaine *(réf. §6.1, p. 11)*
1. **DNS du contrôleur** : le poste doit pointer vers `192.168.10.10` pour localiser `cpstogo.local`.
2. **Synchronisation horaire** : l'authentification **Kerberos tolère un écart maximal de 5 minutes** ; au-delà, la jonction et l'ouverture de session échouent.
3. **Flux réseau ouverts vers le `DC`** :

| Flux | Port | Utilité *(réf. §6.1, p. 11)* |
| :--- | :--- | :--- |
| **`DNS`** | `53 TCP/UDP` | Localisation du domaine et des contrôleurs |
| **`Kerberos`** | `88 TCP/UDP` | Authentification par tickets |
| **`LDAP`** | `389 TCP/UDP` | Lecture de l'annuaire |
| **`SMB`** | `445 TCP` | Accès au partage **`SYSVOL`** (`GPO`) et ressources |
| **`LDAPS`** | `636 TCP` | `LDAP` sécurisé par TLS (selon configuration) |

### 6.2. Jonction au domaine (GUI et PowerShell) *(réf. §6.2–6.4, p. 11)*
- **En `GUI` (Windows 10/11)** : *Paramètres $\to$ Système $\to$ Informations $\to$ Renommer ce PC* $\to$ *Joindre un domaine* $\to$ `cpstogo.local` + identifiants administrateur du domaine $\to$ redémarrer.
- **En `PowerShell`** *(avec passage explicite de `-Credential` pour permettre l'automatisation, contrairement au support de séance qui l'omettait, réf. §6.3 p. 11)* :

```powershell
Resolve-DnsName cpstogo.local
Add-Computer -DomainName "cpstogo.local" -Credential (Get-Credential "cpstogo\Administrator") -Restart
# Après redémarrage, ouvrir une session avec un compte du domaine (ex. user1)
```

### 6.3. Vérifications complètes (`TP Étape 5`) et ordre de diagnostic *(réf. §6.5, p. 12)*

| Test | Commande | Ce qu'il vérifie *(réf. §6.5, p. 12)* |
| :--- | :--- | :--- |
| **Test DNS** | `Resolve-DnsName SRV-AD-01` | Résolution du nom du `DC` |
| **Test DHCP** | `Get-DhcpServerv4Lease` *(sur le serveur)* | Baux actifs et IP attribuées |
| **Test GPO** | `gpresult /h C:\rapportGPO.html` *(ou `gpresult /r`)* | `GPO` réellement appliquées au poste |
| **Localisation DC** | `nltest /dsgetdc:cpstogo.local` | Le poste trouve bien un `DC` pour son domaine |
| **Test d'heure** | `w32tm /query /status` | Horloge synchronisée avec le domaine |
| **Test de jonction** | `Get-ComputerInfo -Property CsDomain` | Le poste est bien membre de `cpstogo.local` |

**Méthode de diagnostic en cas d'échec** *(remontée de la chaîne dans l'ordre, réf. §6.5 p. 12)* :
**(1) `ipconfig /all`** (IP + DNS) $\to$ **(2) `Resolve-DnsName`** (DNS) $\to$ **(3) `nltest /dsgetdc:...`** (DC) $\to$ **(4) `w32tm /query /status`** (heure) $\to$ **(5) `gpupdate /force` & `gpresult`** (`GPO`).

---

## 7. Annexes A & B : Référence des cmdlets PowerShell et Glossaire *(réf. p. 14–15)*

### 7.1. Annexe A : Cmdlets et commandes du Chapitre 3 *(réf. p. 14)*

| Commande | Usage *(réf. Annexe A, p. 14)* |
| :--- | :--- |
| `Install-WindowsFeature` | Installe le rôle `DNS` ou `DHCP` (`-Name`) |
| `Add-DnsServerResourceRecordA` | Ajoute un enregistrement `A` dans une zone |
| `Add-DnsServerPrimaryZone` | Crée une zone primaire (ex. zone inverse `NetworkId`) |
| `Get-DnsServerZone` / `Get-DnsServerResourceRecord` | Liste les zones et enregistrements DNS |
| `Resolve-DnsName` | Teste la résolution d'un nom DNS |
| `Add-DhcpServerInDC` | Autorise le serveur `DHCP` dans Active Directory |
| `Add-DhcpServerv4Scope` | Crée un scope `DHCP` |
| `Set-DhcpServerv4OptionValue` | Définit les options `003`, `006`, `015` transmises aux clients |
| `Add-DhcpServerv4Reservation` | Crée une réservation `DHCP` liée à une adresse `MAC` |
| `Get-DhcpServerv4Lease` | Liste les baux `DHCP` actifs |
| `New-GPO` / `Get-GPO` | Crée une `GPO` ou liste les `GPO` du domaine |
| `New-GPLink` | Lie une `GPO` à un site, un domaine ou une `OU` |
| `Get-GPInheritance` | Affiche les `GPO` héritées par une `OU` |
| `Set-GPRegistryValue` | Définit une valeur de registre dans une `GPO` |
| `Add-Computer` | Joint un poste client au domaine |
| `gpupdate` / `gpresult` | Force l'application des `GPO` / affiche les `GPO` appliquées |
| `nltest` / `w32tm` | Localise un `DC` / contrôle la synchronisation horaire |

### 7.2. Annexe B : Lexique complet du Chapitre 3 *(réf. p. 15)*
- **`A`** : enregistrement `DNS` associant un nom à une adresse `IPv4`.
- **`Bail (lease)`** : durée pendant laquelle une IP est attribuée à un client `DHCP`.
- **`CNAME`** : enregistrement `DNS` créant un alias vers un autre nom.
- **`DHCP`** : *Dynamic Host Configuration Protocol*, distribution automatique des paramètres réseau.
- **`DNS`** : *Domain Name System*, résolution de noms en adresses IP et inversement.
- **`DORA`** : *Discover, Offer, Request, Acknowledge*, séquence d'attribution d'un bail `DHCP`.
- **`DFSR`** : *Distributed File System Replication*, réplication utilisée pour `SYSVOL`.
- **`GPO`** : *Group Policy Object*, ensemble de paramètres de stratégie de groupe.
- **`LSDOU`** : ordre d'application des `GPO` (*Local, Site, Domain, Organizational Unit*).
- **`PTR`** : enregistrement `DNS` de résolution inverse (adresse IP $\to$ nom).
- **`Réservation`** : IP fixe attribuée par `DHCP` à une adresse `MAC` donnée.
- **`Scope`** : plage d'adresses IP qu'un serveur `DHCP` peut attribuer.
- **`SRV`** : enregistrement `DNS` localisant un service (protocole, port, cible).
- **`SYSVOL`** : dossier partagé du domaine contenant scripts et modèles de `GPO`.
- **`Zone intégrée à AD`** : zone `DNS` stockée dans l'annuaire et répliquée entre contrôleurs.

---

## 8. Module 6 : Révision et évaluation *(30 min)* — Exercices et travail personnel corrigés *(réf. §2.3–6.6, §7.1–7.3 & Annexe C, p. 4–16)*

> **Mode d'emploi :** En situation d'examen de 30 minutes (`§7.1`), traiter en priorité les exercices **1, 2, 5 et 8** de la Partie B sans support, puis vérifier avec les corrigés.

### Partie A — Questions de compréhension des Modules 1 à 5 *(réf. §2.3, §3.4, §4.5, §5.7, §6.6)*

- [ ] **M1.1 — Pourquoi un poste qui obtient une IP valide mais un DNS erroné ne peut-il pas rejoindre le domaine ?** *(réf. §2.3, p. 4)*
> [!success]- Corrigé M1.1
> Pour joindre `cpstogo.local`, le poste doit localiser le contrôleur de domaine en interrogeant le `DNS` sur les enregistrements **`SRV`** (`_ldap._tcp.dc._msdcs.cpstogo.local`). Un `DNS` externe ou erroné ignore cette zone interne et renvoie « domaine introuvable », même si la connectivité IP est bonne.

- [ ] **M1.2 — Quelle conséquence aurait la panne du DHCP sur des postes déjà configurés ? Et sur un poste qui démarre pour la première fois ?** *(réf. §2.3, p. 4)*
> [!success]- Corrigé M1.2
> - **Postes déjà configurés :** aucun impact immédiat tant que leur bail actif n'expire pas (ils continuent à travailler jusqu'à l'échec des tentatives de renouvellement après mi-parcours).
> - **Nouveau poste :** n'obtient ni IP, ni masque, ni `DNS` (tombe en adresse `APIPA` `169.254.x.x`) et ne peut ni communiquer sur le sous-réseau ni joindre le domaine.

- [ ] **M1.3 — Dans la chaîne `DHCP, DNS, AD, GPO`, quel service est le point de défaillance le plus dangereux ? Justifiez.** *(réf. §2.3, p. 4)*
> [!success]- Corrigé M1.3
> Le **`DNS`** (ou **`AD DS`** selon l'angle, mais le `DNS` paralyse tout immédiatement) : dès que `DNS` tombe, même les postes ayant déjà une IP valide et un bail actif perdent la localisation du `DC`, l'authentification Kerberos, la réplication `SYSVOL` et l'application des `GPO` sur l'ensemble du parc.

- [ ] **M2.1 — Quel enregistrement permet de localiser un `DC`, et pourquoi n'est-ce pas un enregistrement `A` ?** *(réf. §3.4, p. 6)*
> [!success]- Corrigé M2.1
> C'est l'enregistrement **`SRV`** (`_ldap._tcp.dc._msdcs.cpstogo.local`). Un enregistrement `A` ne donne qu'une IP pour un nom de machine connu, alors qu'un `SRV` indique quel serveur rend un **service donné** (LDAP, Kerberos), sur quel **protocole/port** et avec quelle priorité/poids.

- [ ] **M2.2 — Un étudiant crée un `PTR` dans la zone directe. Pourquoi échoue-t-il et où le placer ?** *(réf. §3.4, p. 6)*
> [!success]- Corrigé M2.2
> La résolution inverse interroge le domaine spécial `in-addr.arpa` en inversant les octets de l'IP (`10.10.168.192.in-addr.arpa`). Un `PTR` créé dans la zone directe `cpstogo.local` ne sera jamais interrogé : il doit être placé dans la **zone de recherche inversée** `10.168.192.in-addr.arpa` (`192.168.10.0/24`).

- [ ] **M2.3 — Quel est l'intérêt d'un `CNAME` plutôt que d'un second enregistrement `A` vers la même IP ?** *(réf. §3.4, p. 6)*
> [!success]- Corrigé M2.3
> Le `CNAME` pointe vers un nom canonique (ex. `fileserver` $\to$ `SRV-FICHIERS`) : si l'IP de `SRV-FICHIERS` change, on met à jour **un seul enregistrement `A`** et tous les alias `CNAME` suivent automatiquement sans risque d'incohérence.

- [ ] **M3.1 — Pourquoi le serveur `DHCP` doit-il être autorisé dans `AD`, et que se passe-t-il sinon ?** *(réf. §4.5, p. 8)*
> [!success]- Corrigé M3.1
> L'autorisation dans `AD` empêche des serveurs `DHCP` non contrôlés (*rogue DHCP*) de distribuer de fausses configurations réseau. Un serveur `DHCP` Windows non autorisé (`Add-DhcpServerInDC`) **refuse de démarrer la distribution de baux** sur un domaine.

- [ ] **M3.2 — Un poste reçoit `169.254.x.x`. Quelles sont les deux causes les plus probables ?** *(réf. §4.5, p. 8)*
> [!success]- Corrigé M3.2
> Adresse **`APIPA`** (*Automatic Private IP Addressing*, auto-attribuée faute de réponse `DHCP`). Causes : (1) serveur `DHCP` **injoignable / arrêté / non autorisé dans `AD`** ou sur un autre commutateur virtuel ; (2) **scope épuisé ou inactif** (ou câble/interface virtuelle déconnectée).

- [ ] **M3.3 — Pourquoi réserver une IP à une imprimante plutôt que de la laisser en bail dynamique dans le scope ?** *(réf. §4.5, p. 8)*
> [!success]- Corrigé M3.3
> Une imprimante réseau doit garder une IP **stable et prévisible** pour que les files d'impression et pilotes des postes ne cassent pas au renouvellement du bail, tout en centralisant sa configuration (passerelle, DNS) dans `DHCP`.

- [ ] **M4.1 — Dans `LSDOU`, deux GPO définissent le même paramètre sur le domaine et sur `OU=Workstations`. Laquelle s'applique ?** *(réf. §5.7, p. 10)*
> [!success]- Corrigé M4.1
> La GPO liée à **`OU=Workstations`** s'applique, car dans `LSDOU` elle s'exécute après celle du domaine (règle de proximité : la dernière appliquée gagne), sauf si la GPO de domaine est marquée **`Enforced`**.

- [ ] **M4.2 — Comment exclure `GG-Stagiaires` de `Secure-Workstations` sans supprimer le lien de la GPO ?** *(réf. §5.7, p. 10)*
> [!success]- Corrigé M4.2
> Utiliser le **filtrage de sécurité** (*Security Filtering* / onglet Délégation $\to$ Avancé) pour **refuser l'autorisation « Appliquer la stratégie de groupe »** à `GG-Stagiaires` (ou ne restreindre l'application qu'aux groupes concernés), sans supprimer le lien qui reste utile aux autres utilisateurs de l'OU.

- [ ] **M4.3 — Quelle différence entre Configuration ordinateur et Configuration utilisateur pour le verrouillage de session ?** *(réf. §5.7, p. 10)*
> [!success]- Corrigé M4.3
> En **Configuration ordinateur**, le verrouillage s'applique au poste physique quel que soit l'utilisateur qui s'y connecte ; en **Configuration utilisateur**, il suit le compte utilisateur sur tous les postes du domaine où il ouvre une session.

- [ ] **M5.1 — Un poste a une IP valide, mais la jonction échoue avec une erreur de localisation. Première vérification ?** *(réf. §6.6, p. 12)*
> [!success]- Corrigé M5.1
> Vérifier que le **serveur `DNS` configuré sur le poste** (`ipconfig /all`) est bien `192.168.10.10` (`SRV-AD-01`) puis tester la résolution du domaine (`Resolve-DnsName cpstogo.local` et les `SRV` via `nltest /dsgetdc:cpstogo.local`).

- [ ] **M5.2 — Pourquoi un écart d'horloge > 5 minutes bloque-t-il l'authentification ?** *(réf. §6.6, p. 12)*
> [!success]- Corrigé M5.2
> Le protocole **Kerberos** horodate ses tickets pour contrer les attaques par rejeu (*replay attack*) et impose par défaut une tolérance maximale de **5 minutes** entre client et contrôleur de domaine.

- [ ] **M5.3 — `gpresult /r` ne montre pas `Secure-Workstations`. Citez trois causes possibles.** *(réf. §6.6, p. 12)*
> [!success]- Corrigé M5.3
> (1) GPO non liée ou liée à une mauvaise `OU` (poste dans `Computers` par défaut) ; (2) filtrage de sécurité / `WMI` excluant le poste ou l'utilisateur ; (3) paramètre non défini (GPO vide), lien désactivé ou `gpupdate /force` non encore appliqué / `SYSVOL` inaccessible.

---

### Partie B — Les 8 Exercices de révision officiels *(réf. §7.1 & Annexe C, p. 13 & 16)*

- [ ] **Ex. 1 ★ (Prioritaire) :** Décrivez la chaîne `DHCP, DNS, Active Directory, GPO` et l'effet d'une panne à chaque étape.
> [!success]- Corrigé Ex. 1
> `DHCP` fournit IP/masque/DNS $\to$ `DNS` localise le `DC` (`SRV`) $\to$ `AD` authentifie (`Kerberos`) $\to$ `GPO` applique les politiques (`SYSVOL`). Panne `DHCP` = nouveaux postes sans IP (`169.254.x.x`) ; panne `DNS` = échec authentification/jonction/réplication ; panne `AD` = tout le domaine bloqué ; absence `GPO` = aucune gouvernance ni conformité.

- [ ] **Ex. 2 ★ (Prioritaire) :** Donnez le rôle de `A`, `PTR`, `CNAME`, `SRV`, et citez l'enregistrement localisant un `DC`.
> [!success]- Corrigé Ex. 2
> `A` = nom $\to$ IPv4 ; `PTR` = IP $\to$ nom (zone inverse) ; `CNAME` = alias vers un nom ; `SRV` = localisation de service (protocole, port, cible). Enregistrement localisant un `DC` : **`_ldap._tcp.dc._msdcs.cpstogo.local`** (de type `SRV`).

- [ ] **Ex. 3 :** Expliquez le processus `DORA` et le rôle du bail `DHCP`.
> [!success]- Corrigé Ex. 3
> `Discover` (diffusion client) $\to$ `Offer` (proposition serveur) $\to$ `Request` (acceptation client) $\to$ `Acknowledge` (validation serveur). Le **bail** est la durée d'attribution de l'IP ; le client le renouvelle automatiquement à mi-parcours (`50 %`).

- [ ] **Ex. 4 :** Expliquez l'ordre `LSDOU` avec un exemple de conflit résolu par la règle de proximité.
> [!success]- Corrigé Ex. 4
> `Local` $\to$ `Site` $\to$ `Domain` $\to$ `OU`. Si un même paramètre est défini dans une GPO liée au domaine `cpstogo.local` et dans une GPO liée à `OU=Workstations`, la **GPO de l'OU** gagne car elle s'applique en dernier et est la plus proche de l'objet.

- [ ] **Ex. 5 ★ (Prioritaire) :** Un poste ayant une IP valide ne peut rejoindre le domaine. Listez les vérifications dans l'ordre.
> [!success]- Corrigé Ex. 5
> (1) `ipconfig /all` (vérifier DNS = `192.168.10.10`), (2) `Resolve-DnsName cpstogo.local` (résolution DNS), (3) `nltest /dsgetdc:cpstogo.local` (localisation du `DC`), (4) `w32tm /query /status` (écart horaire < 5 min), (5) ports `53`, `88`, `389`, `445` ouverts (`Test-NetConnection`), puis (6) `Add-Computer`.

- [ ] **Ex. 6 :** Rédigez la commande PowerShell créant une réservation `DHCP` pour une adresse `MAC` connue.
> [!success]- Corrigé Ex. 6
> ```powershell
> Add-DhcpServerv4Reservation -ScopeId 192.168.10.0 -IPAddress <IP> -ClientId "<MAC>" -Name "<Nom>"
> ```

- [ ] **Ex. 7 :** Une GPO est liée à une OU mais sans effet sur les postes. Quatre hypothèses et le test pour les départager ?
> [!success]- Corrigé Ex. 7
> Hypothèses : (1) lien désactivé ou mauvaise OU (poste hors de l'OU), (2) filtrage de sécurité ou `WMI` excluant les postes, (3) GPO vide / paramètre non configuré dans le bon nœud (Ordinateur vs Utilisateur), (4) `Block Inheritance` actif sur une sous-OU. Tests : **`gpresult /h C:\rapport.html`** (ou `gpresult /r`), **`GPO Results`** dans `gpmc.msc` et **`Get-GPInheritance`**.

- [ ] **Ex. 8 ★ (Prioritaire) :** Pourquoi autoriser le `DHCP` dans `AD` et avec quelle commande ?
> [!success]- Corrigé Ex. 8
> Pour empêcher des serveurs `DHCP` non autorisés de distribuer de fausses configurations sur le réseau du domaine ; tant qu'il n'est pas autorisé, le service ne distribue aucune IP. Commande : **`Add-DhcpServerInDC -DnsName "SRV-AD-01.cpstogo.local" -IPAddress 192.168.10.10`**.

---

### Partie C — Travail personnel : Mise en service d'un site distant *(réf. §7.2 & Annexe C, p. 13 & 16)*

- [ ] **Cas pratique :** Une agence distante doit intégrer `cpstogo.local`. Elle dispose du sous-réseau **`192.168.20.0/24`**, d'un serveur `DHCP` local et d'un poste de test. Elle doit résoudre le domaine, recevoir une IP valide et appliquer une GPO liée à `OU=Workstations-Agence`. Décrivez dans l'ordre : (1) `DNS`, (2) `DHCP`, (3) `GPO`, (4) tests de validation.
> [!success]- Corrigé du Travail Personnel (Site Distant)
> 1. **`DNS` (avant jonction) :** créer la zone de recherche inversée **`20.168.192.in-addr.arpa`** (`Add-DnsServerPrimaryZone -NetworkId "192.168.20.0/24" -ReplicationScope "Domain"`), les enregistrements `A` si besoin, et vérifier que les postes de l'agence pointent vers `192.168.10.10` (ou un `DNS` local/relais répliquant/transférant vers `SRV-AD-01`).
> 2. **`DHCP` (avant jonction) :** autoriser le serveur DHCP dans `AD` (`Add-DhcpServerInDC`), créer le scope `192.168.20.0` (masque `255.255.255.0`), et définir les options **`003`** (passerelle locale de l'agence, ex. `192.168.20.1`), **`006`** (`192.168.10.10` pour joindre `AD`) et **`015`** (`cpstogo.local`).
> 3. **Jonction & `GPO` :** créer l'OU **`Workstations-Agence`**, lier la GPO (`New-GPLink -Name "..." -Target "OU=Workstations-Agence,..."`), puis joindre le poste (`Add-Computer`) et déplacer son compte ordinateur dans cette OU (la GPO s'applique *après* la jonction).
> 4. **Tests de validation sur le poste de l'agence :** `ipconfig /all` (IP en `192.168.20.x` + DNS `.10.10`) $\to$ `Resolve-DnsName cpstogo.local` $\to$ `nltest /dsgetdc:cpstogo.local` $\to$ `w32tm /query /status` $\to$ `gpupdate /force` et `gpresult /h C:\rapport.html`.
