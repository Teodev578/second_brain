---
type: rapport-tp
created: 2026-12-16
matiere: "Cybersécurité — Typologies Offensives et Défensives"
sujet: "Rapport d'audit de vulnérabilités — Metasploitable 2"
tags:
  - etudes
  - rapport
  - cybersecurite
  - audit
  - metasploitable2
  - nmap
  - cve
  - hardening
  - metasploit
  - pentest
---

# Rapport d'audit de vulnérabilités — Metasploitable 2

> [!abstract] Résumé exécutif
> Ce rapport présente les résultats d'une campagne d'identification de vulnérabilités menée en environnement de laboratoire isolé sur une machine virtuelle **Metasploitable 2** (`192.168.122.88`) depuis une station d'audit **Debian 13**. La cartographie des ports et des bannières de services réalisée avec `nmap -sV` met en évidence **23 ports TCP ouverts** sur les 1 000 ports les plus courants, révélant une surface d'attaque anormalement étendue. L'analyse des versions et de la configuration réseau permet d'établir **10 vulnérabilités majeures** (auxquelles s'ajoutent 4 constats complémentaires), couvrant plusieurs familles de risques : portes dérobées intégrées en amont, exécution de code à distance, protocoles d'administration en clair, exposition de services internes et obsolescence logicielle critique. Le document intègre également la phase préparatoire d'exploitation sous **Metasploit Framework** ciblant la porte dérobée `vsftpd 2.3.4` (**CVE-2011-2523**), sans déclenchement effectif de l'intrusion à ce stade, avant de déboucher sur un plan de durcissement (*hardening*) hiérarchisé par ordre de priorité.

---

## 1. Contexte et environnement de laboratoire

L'exercice a pour objectif d'évaluer la posture de sécurité d'une machine cible volontairement vulnérable en adoptant une démarche méthodologique d'audit : découverte des services exposés, corrélation avec les référentiels publics de vulnérabilités (**CVE** et **CWE**), évaluation de l'impact selon la triade **Confidentialité, Intégrité, Disponibilité (CIA)**, puis formulation de mesures de remédiation.

L'infrastructure virtuelle déployée sur l'hôte Arch Linux repose sur les composants suivants :

| Composant | Rôle | Détails techniques |
| :--- | :--- | :--- |
| **Hyperviseur** | Virtualisation | QEMU/KVM piloté via `virt-manager` 5.1.0 |
| **Réseau virtuel** | Interconnexion isolée | Réseau `libvirt` `192.168.122.0/24` (NAT isolé du réseau physique) |
| **Machine d'audit** | Station d'analyse | VM `debian13` équipée de `nmap 7.993` |
| **Machine attaquante (Metasploit)** | Préparation d'exploitation | VM **Kali Linux** équipée de **Metasploit Framework** (`msfconsole`) |
| **Machine cible** | Système audité | Metasploitable 2 (`metasploitable-linux-2.0.0`, base Ubuntu 8.04 LTS / noyau Linux 2.6.24) |
| **Adressage cible** | Identification réseau | IP `192.168.122.88` — MAC `52:54:00:B3:6F:3B` (carte QEMU virtual NIC) |

> [!warning] Cadre d'intervention et confinement réseau
> Metasploitable 2 est une distribution intentionnellement dépourvue de mécanismes de protection modernes et exposant des services compromis. Elle doit impérativement demeurer confinée dans un réseau virtuel isolé (`libvirt` NAT ou réseau privé hôte uniquement) et ne jamais être raccordée directement à un réseau de production ou à Internet.

---

## 2. Méthodologie et cartographie réseau (`nmap -sV`)

La démarche d'audit s'est articulée en trois étapes purement observationnelles :

1. **Validation de la configuration et de la connectivité réseau :** relevé de l'interface `eth0` sur la cible (`ifconfig`) confirmant l'adresse `192.168.122.88/24`, suivi d'un test d'accessibilité ICMP depuis `debian13` (`ping -c 3 192.168.122.88`).
2. **Inventaire des ports et détection de versions :** exécution d'un balayage TCP avec identification des services et bannières (`nmap -sV 192.168.122.88`).
3. **Corrélation et analyse des risques :** rapprochement des empreintes applicatives détectées avec les bases de vulnérabilités connues (NVD/CVE, CWE) et les bonnes pratiques de durcissement système.

### Résultat brut du scan `nmap`

```text
└─$ nmap -sV 192.168.122.88
Starting Nmap 7.993 ( https://nmap.org ) at 2026-12-16 17:18 +0100
Nmap scan report for 192.168.122.88
Host is up (0.00016s latency).                                                                                                                              
Not shown: 977 closed tcp ports (reset)                                                                                                                     
PORT     STATE SERVICE     VERSION                                                                                                                          
21/tcp   open  ftp         vsftpd 2.3.4                                                                                                                     
22/tcp   open  ssh         OpenSSH 4.7p1 Debian 8ubuntu1 (protocol 2.0)                                                                                     
23/tcp   open  telnet      Linux telnetd                                                                                                                    
25/tcp   open  smtp        Postfix smtpd                                                                                                                    
53/tcp   open  domain      ISC BIND 9.4.2                                                                                                                   
80/tcp   open  http        Apache httpd 2.2.8 ((Ubuntu) DAV/2)                                                                                              
111/tcp  open  rpcbind     2 (RPC #100000)                                                                                                                  
139/tcp  open  netbios-ssn Samba smbd 3.X - 4.X (workgroup: WORKGROUP)                                                                                      
445/tcp  open  netbios-ssn Samba smbd 3.X - 4.X (workgroup: WORKGROUP)                                                                                      
512/tcp  open  exec?                                                                                                                                        
513/tcp  open  login?                                                                                                                                       
514/tcp  open  shell?                                                                                                                                       
1099/tcp open  java-rmi    GNU Classpath grmiregistry
1524/tcp open  bindshell   Metasploitable root shell
2049/tcp open  nfs         2-4 (RPC #100003)
2121/tcp open  ftp         ProFTPD 1.3.1
3306/tcp open  mysql       MySQL 5.0.51a-3ubuntu5
5432/tcp open  postgresql  PostgreSQL DB 8.3.0 - 8.3.7
5900/tcp open  vnc         VNC (protocol 3.3)
6000/tcp open  X11         (access denied)
6667/tcp open  irc         UnrealIRCd
8009/tcp open  ajp13       Apache Jserv (Protocol v1.3)
8180/tcp open  http        Apache Tomcat/Coyote JSP engine 1.1
1 service unrecognized despite returning data. If you know the service/version, please submit the following fingerprint at https://nmap.org/cgi-bin/submit.cgi?new-service :
SF-Port514-TCP:V=7.993%I=7%D=12/16%Time=6B22B9DD%P=x86_64-pc-linux-gnu%r(N
SF:ULL,2B,"\x01Couldn't\x20get\x20address\x20for\x20your\x20host\x20\(kali
SF:\)\n");
MAC Address: 52:54:00:B3:6F:3B (QEMU virtual NIC)
Service Info: Hosts:  metasploitable.localdomain, irc.Metasploitable.LAN; OSs: Unix, Linux; CPE: cpe:/o:linux:linux_kernel

Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 64.84 seconds
```

### Enseignement général sur la surface d'attaque

L'observation de la sortie `nmap` révèle d'emblée un non-respect du principe de moindre exposition : **23 ports TCP** répondent simultanément sans filtrage pare-feu intermédiaire (`reset` sur les ports fermés uniquement). Plusieurs services redondants (deux serveurs FTP distincts sur `21` et `2121`, deux serveurs HTTP sur `80` et `8180`, plusieurs protocoles d'accès distant dont `22`, `23`, `512–514`, `1524`, `5900`) cohabitent sur un système d'exploitation dont le support est expiré depuis plus d'une décennie.

---

## 3. Tableau récapitulatif des vulnérabilités majeures

| # | Port(s) | Service / Version observée | Vulnérabilité identifiée | Référence (CVE / CWE) | Criticité | Remédiation clé |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `1524/tcp` | `bindshell` | Shell `root` exposé sans authentification | CWE-306 | **Critique** | Désactiver le service (`inetd`/`xinetd`) et bloquer le port |
| 2 | `21/tcp` | `vsftpd 2.3.4` | Porte dérobée introduite dans l'archive officielle | **CVE-2011-2523** | **Critique** | Mettre à jour vers une version saine ; remplacer FTP par SFTP |
| 3 | `6667/tcp` | `UnrealIRCd` (3.2.8.1) | Porte dérobée dans le code source distribué en amont | **CVE-2010-2075** | **Critique** | Supprimer le service IRC ou déployer une version vérifiée |
| 4 | `139/tcp`, `445/tcp` | `Samba smbd 3.X` | Injection de commandes via `username map script` | **CVE-2007-2447** | **Critique** | Mettre à jour vers Samba/SMBv3 chiffré et filtrer les ports |
| 5 | `23/tcp`, `512–514/tcp` | `telnetd`, `rexec`, `rlogin`, `rsh` | Flux non chiffrés et confiance par IP/hôte faible | CWE-319 / CWE-287 | **Élevée à Critique** | Désinstaller Telnet et les `r-services` ; imposer SSH |
| 6 | `22/tcp` | `OpenSSH 4.7p1 Debian 8ubuntu1` | Obsolescence et clés générées sur PRNG OpenSSL faible | **CVE-2008-0166** | **Élevée** | Mettre à jour OpenSSH et régénérer toutes les clés (`Ed25519`) |
| 7 | `1099/tcp` | `GNU Classpath grmiregistry` (`Java RMI`) | Registre exposé, chargement distant et désérialisation non sûre | CWE-502 | **Critique** | Cloisonner le port, restreindre `useCodebaseOnly` et filtrer |
| 8 | `8180/tcp`, `8009/tcp` | `Apache Tomcat / Coyote JSP 1.1` & `AJP13` | Version obsolète, identifiants Manager par défaut, AJP13 public | CWE-798 | **Élevée à Critique** | Migrer Tomcat, restreindre `/manager` et désactiver/lier AJP13 en local |
| 9 | `2049/tcp`, `111/tcp` | `NFS 2-4` & `rpcbind` | Exportation de système de fichiers trop permissive | CWE-732 | **Élevée à Critique** | Restreindre `/etc/exports`, activer `root_squash` ou désactiver NFS |
| 10 | `3306`, `5432`, `5900/tcp` | `MySQL 5.0.51a`, `PostgreSQL 8.3`, `VNC 3.3` | SGBD et bureau distant obsolètes exposés avec auth. faible | CWE-284 / CWE-521 | **Élevée à Critique** | Lier les SGBD à `127.0.0.1`, durcir les comptes, tunnels SSH |

---

## 4. Analyse détaillée des vulnérabilités et remédiations

### 4.1. Shell administrateur exposé sans authentification (`1524/tcp` — `bindshell`)
- **Service / Port :** `bindshell` (`Metasploitable root shell`) sur `1524/tcp`.
- **Criticité et référence :** Critique — **CWE-306** (*Missing Authentication for Critical Function*).
- **Mécanisme technique :** Le port `1524/tcp` (historiquement associé à `ingreslock`) est configuré sur Metasploitable 2 pour lier directement un interpréteur de commandes disposant des privilèges `root` à une socket réseau en écoute, sans aucun contrôle d'accès ni demande d'authentification.
- **Impact (CIA) :** Perte totale et immédiate de la **confidentialité**, de l'**intégrité** et de la **disponibilité** de l'hôte, tout client joignant le port obtenant un accès administrateur complet.
- **Mesures de remédiation :** Désactiver immédiatement l'entrée correspondante dans la configuration d'`inetd` ou `xinetd`, arrêter le démon en cours d'exécution et bloquer le port `1524/tcp` au pare-feu. Dans un contexte réel de production, une telle découverte constitue un indicateur de compromission imposant la mise hors ligne, l'investigation forensique et la réinstallation complète du système.

### 4.2. Porte dérobée logicielle dans `vsftpd 2.3.4` (`21/tcp` — `ftp`)
- **Service / Port :** `vsftpd 2.3.4` sur `21/tcp`.
- **Criticité et référence :** Critique — **CVE-2011-2523**.
- **Mécanisme technique :** L'archive source officielle de `vsftpd 2.3.4` distribuée en 2011 a fait l'objet d'une compromission de la chaîne d'approvisionnement (*supply chain attack*). Une porte dérobée y a été insérée dans la routine de gestion de l'authentification, ouvrant un shell distant lorsqu'une séquence spécifique est reçue dans le champ utilisateur.
- **Impact (CIA) :** Exécution de code arbitraire à distance avec les privilèges du service FTP, compromettant intégralement le système hôte.
- **Mesures de remédiation :** Supprimer immédiatement cette version compromise, installer une version maintenue issue de dépôts officiels vérifiés par signature cryptographique (PGP/SHA-256), et remplacer autant que possible le protocole FTP (non chiffré) par **SFTP** reposant sur SSH.

### 4.3. Porte dérobée dans `UnrealIRCd` (`6667/tcp` — `irc`)
- **Service / Port :** `UnrealIRCd` sur `6667/tcp`.
- **Criticité et référence :** Critique — **CVE-2010-2075**.
- **Mécanisme technique :** L'instance déployée sur Metasploitable 2 correspond à `UnrealIRCd 3.2.8.1`. Comme pour `vsftpd`, les archives de cette version avaient été altérées en amont sur les miroirs de distribution entre fin 2009 et juin 2010 pour y introduire une instruction exécutant des commandes système à la réception d'un préfixe spécifique sur le canal réseau.
- **Impact (CIA) :** Exécution de commandes système à distance sous l'identité du compte exécutant le serveur IRC, permettant le rebond vers d'autres failles locales ou l'exfiltration de données.
- **Mesures de remédiation :** Désinstaller purement et simplement le serveur IRC s'il ne répond à aucun besoin métier légitime. En cas de nécessité opérationnelle, déployer une version récente authentifiée par son empreinte cryptographique, dans un environnement cloisonné et avec un compte sans privilèges.

### 4.4. Injection de commandes dans `Samba smbd 3.X` (`139/tcp` et `445/tcp`)
- **Service / Port :** `Samba smbd 3.X - 4.X` sur `139/tcp` (NetBIOS) et `445/tcp` (SMB).
- **Criticité et référence :** Critique — **CVE-2007-2447** (*Username map script command execution*).
- **Mécanisme technique :** Les versions de Samba comprises entre `3.0.0` et `3.0.25rc3` (Metasploitable 2 embarque Samba `3.0.20`) transmettent sans assainissement suffisant les noms d'utilisateurs fournis lors d'appels RPC MS-RPC à un interpréteur shell lorsqu'une directive `username map script` est active ou via certains paramètres d'authentification.
- **Impact (CIA) :** Exécution de code à distance avec les privilèges `root` sans nécessiter d'identifiants valides préalables.
- **Mesures de remédiation :** Mettre à niveau Samba vers une branche activement supportée, imposer l'usage de **SMBv3** avec signature et chiffrement des échanges, désactiver les protocoles obsolètes SMBv1 et NetBIOS sur TCP/IP (`139/tcp`), et restreindre l'accès au port `445/tcp` aux seuls sous-réseaux d'administration autorisés.

### 4.5. Protocoles d'administration en clair et authentification faible (`23/tcp` et `512–514/tcp`)
- **Services / Ports :** `Linux telnetd` (`23/tcp`) ainsi que la suite Berkeley `rexec` (`512/tcp`), `rlogin` (`513/tcp`) et `rsh` (`514/tcp`).
- **Criticité et référence :** Élevée à Critique — **CWE-319** (*Cleartext Transmission of Sensitive Information*) et **CWE-287** (*Improper Authentication*).
- **Mécanisme technique :** Telnet transporte les mots de passe, les commandes et les sorties terminal en clair sur le réseau, les exposant à toute écoute passive (*sniffing*). Parallèlement, les services `rsh`/`rlogin`/`rexec` (dont la bannière sur le port `514` renvoie ici une erreur de résolution d'adresse pour l'hôte appelant) s'appuient historiquement sur une relation de confiance par adresse IP ou nom d'hôte (`/etc/hosts.equiv`, fichiers `.rhosts`), facilement falsifiable sur un réseau local.
- **Impact (CIA) :** Interception triviale d'identifiants administratifs et contournement du mécanisme d'authentification menant à une prise de contrôle interactive de la machine.
- **Mesures de remédiation :** Désinstaller définitivement `telnetd`, `rsh-server` et `inetutils` hérités, désactiver les entrées associées dans `/etc/inetd.conf` et centraliser l'administration distante exclusivement sur une version durcie et à jour d'**SSH**.

### 4.6. `OpenSSH 4.7p1 Debian 8ubuntu1` obsolète et clés faibles (`22/tcp` — `ssh`)
- **Service / Port :** `OpenSSH 4.7p1 Debian 8ubuntu1 (protocol 2.0)` sur `22/tcp`.
- **Criticité et référence :** Élevée — **CVE-2008-0166** et fin de vie logicielle.
- **Mécanisme technique :** Cette version datant de 2008 appartient à la génération de paquets Debian/Ubuntu affectée par la défaillance du générateur de nombres pseudo-aléatoires (PRNG) d'OpenSSL : l'entropie lors de la création des clés cryptographiques était réduite à l'identifiant de processus (`PID`), ne produisant qu'un espace très limité de clés prévisibles. En outre, cette branche ne prend pas en charge les algorithmes cryptographiques modernes.
- **Impact (CIA) :** Usurpation d'identité du serveur ou authentification illégitime par rejeu de clés publiques/privées recalculables à partir de tables pré-générées.
- **Mesures de remédiation :** Mettre à niveau OpenSSH et OpenSSL via un système d'exploitation supporté, révoquer et régénérer l'intégralité des paires de clés hôtes et utilisateurs en privilégiant `Ed25519` (ou RSA 4096 bits minimum), et durcir `/etc/ssh/sshd_config` (`PermitRootLogin no`, `PasswordAuthentication no`, suite de chiffrement moderne).

### 4.7. Registre `Java RMI` exposé sur le réseau (`1099/tcp` — `java-rmi`)
- **Service / Port :** `GNU Classpath grmiregistry` sur `1099/tcp`.
- **Criticité et référence :** Critique — **CWE-502** (*Deserialization of Untrusted Data*).
- **Mécanisme technique :** Le registre `Java RMI` (*Remote Method Invocation*) est exposé sans authentification sur l'interface réseau. Par défaut dans ces implémentations anciennes, le serveur accepte des objets sérialisés provenant de clients distants et autorise le chargement dynamique de classes depuis des emplacements externes (`codebase`).
- **Impact (CIA) :** Exécution de code arbitraire à distance via l'invocation de méthodes distantes et le traitement d'objets Java malveillants.
- **Mesures de remédiation :** Ne jamais exposer un registre RMI sur une interface réseau non sécurisée, activer la propriété `java.rmi.server.useCodebaseOnly=true`, mettre en place des listes blanches de désérialisation (JEP 290 sur les JVM modernes) et filtrer le port `1099/tcp` au niveau du pare-feu.

### 4.8. `Apache Tomcat` obsolète et connecteur `AJP13` exposé (`8180/tcp` et `8009/tcp`)
- **Services / Ports :** `Apache Tomcat/Coyote JSP engine 1.1` (`8180/tcp`) et `Apache Jserv Protocol v1.3` (`8009/tcp`).
- **Criticité et référence :** Élevée à Critique — **CWE-798** (*Use of Hard-coded Credentials*) et obsolescence logicielle.
- **Mécanisme technique :** Le serveur applicatif Tomcat (version 5.5 sur Metasploitable 2) n'est plus maintenu et expose publiquement son interface d'administration (`/manager/html`) protégée par des identifiants par défaut connus, permettant le téléversement et le déploiement d'archives applicatives (`.war`). Simultanément, le connecteur binaire **AJP13** (`8009/tcp`), destiné exclusivement aux échanges internes entre un serveur frontal (Apache HTTP) et Tomcat, écoute sur toutes les interfaces sans chiffrement ni secret partagé.
- **Impact (CIA) :** Déploiement d'applications malveillantes côté serveur et exposition potentielle de fichiers de configuration internes via le protocole AJP.
- **Mesures de remédiation :** Migrer vers une version activement maintenue de Tomcat, supprimer ou restreindre l'interface Manager à l'interface locale avec des mots de passe robustes, et désactiver le connecteur `AJP/1.3` dans `server.xml` (ou le lier strictement à `127.0.0.1` avec authentification par secret).

### 4.9. Partage `NFS` et `rpcbind` exposés sans restriction (`2049/tcp` et `111/tcp`)
- **Services / Ports :** `rpcbind 2` (`111/tcp`) et `nfs 2-4` (`2049/tcp`).
- **Criticité et référence :** Élevée à Critique — **CWE-732** (*Incorrect Permission Assignment for Critical Resource*).
- **Mécanisme technique :** Le démon `rpcbind` (portmapper) annonce les services RPC actifs, dont un serveur NFS exportant le système de fichiers sans filtrage d'adresses IP clientes (configuration typique d'un export `*` sur la racine `/` dans `/etc/exports`).
- **Impact (CIA) :** Lecture de fichiers sensibles (mots de passe, clés privées) et modification directe du système de fichiers à distance si l'export est montable en lecture/écriture.
- **Mesures de remédiation :** Désactiver NFS et `rpcbind` s'ils ne sont pas indispensables. Dans le cas contraire, limiter `/etc/exports` aux seuls sous-répertoires nécessaires et aux adresses IP explicitement autorisées, imposer l'option `root_squash` (empêchant l'usurpation de l'UID 0) et privilégier **NFSv4** avec authentification Kerberos.

### 4.10. Exposition directe des bases de données et de `VNC` (`3306/tcp`, `5432/tcp`, `5900/tcp`)
- **Services / Ports :** `MySQL 5.0.51a-3ubuntu5` (`3306/tcp`), `PostgreSQL DB 8.3.0 - 8.3.7` (`5432/tcp`) et `VNC protocol 3.3` (`5900/tcp`).
- **Criticité et référence :** Élevée à Critique — **CWE-284** (*Improper Access Control*) et **CWE-521** (*Weak Password Requirements*).
- **Mécanisme technique :** Les deux moteurs de bases de données (tous deux en fin de vie et affectés par de multiples vulnérabilités publiques) écoutent sur l'interface réseau externe (`0.0.0.0`) au lieu d'être cantonnés à la boucle locale, tout en acceptant des connexions administratives avec des mots de passe par défaut ou vides. Parallèlement, le serveur graphique VNC (protocole 3.3) ne chiffre pas la session par défaut et repose uniquement sur un mot de passe court de huit caractères maximum.
- **Impact (CIA) :** Exfiltration ou altération complète des bases de données, exécution de commandes système via des fonctions privilégiées de SGBD, et prise de contrôle graphique de la session.
- **Mesures de remédiation :** Configurer `bind-address = 127.0.0.1` (MySQL) et `listen_addresses = 'localhost'` (PostgreSQL), mettre à jour les moteurs vers des versions supportées, appliquer des mots de passe robustes selon le principe du moindre privilège, et désactiver VNC (ou l'encapsuler impérativement dans un tunnel SSH chiffré).

### 4.11. Constats complémentaires issus du scan

Quatre autres services ouverts sur la cible méritent d'être mentionnés pour compléter l'évaluation de la surface d'attaque :

- **`80/tcp` — `Apache httpd 2.2.8 ((Ubuntu) DAV/2)` :** serveur HTTP très ancien activant l'extension WebDAV (`DAV/2`) et hébergeant plusieurs applications web pédagogiques vulnérables aux catégories majeures de l'**OWASP Top 10** (injections SQL, failles XSS, inclusion de fichiers, contournement d'authentification), telles que DVWA, Mutillidae ou phpMyAdmin.
- **`53/tcp` — `ISC BIND 9.4.2` :** version obsolète de serveur DNS concernée historiquement par la faille d'empoisonnement de cache DNS (**CVE-2008-1447** — prévisibilité des ports sources UDP et identifiants de transaction).
- **`2121/tcp` — `ProFTPD 1.3.1` :** présence redondante d'un second serveur FTP sur un port non standard, également obsolète et non chiffré.
- **`25/tcp` — `Postfix smtpd` et `6000/tcp` — `X11 (access denied)` :** exposition inutile d'un relais SMTP potentiellement exploitable pour de l'énumération d'utilisateurs ou du relais mal configuré, ainsi que d'un serveur graphique X11 écoutant sur TCP.

---

## 5. Préparation d'une exploitation sous Metasploit Framework (`vsftpd 2.3.4`)

> [!info] Périmètre de cette étape
> Les opérations ci-dessous correspondent exclusivement à la phase préparatoire de sélection et de paramétrage d'un module d'exploitation dans **Metasploit Framework** depuis la station **Kali Linux**. À ce stade, **aucune intrusion effective dans Metasploitable 2 n'a été déclenchée**, le paramètre `LHOST` du payload demeurant non renseigné.

### 5.1. Déroulement détaillé et analyse des commandes

#### 1. Lancement de la console Metasploit

```text
msfconsole
```

Cette commande initialise l'interface en ligne de commande de **Metasploit Framework**, qui constitue l'environnement de travail central pour :

- rechercher des modules de vulnérabilités et d'exploitation ;
- charger et paramétrer des exploits ainsi que leurs charges utiles ;
- configurer les hôtes cibles et les ports visés ;
- exécuter des vérifications de sécurité contrôlées ;
- gérer les sessions interactives éventuellement obtenues.

#### 2. Recherche d'un module associé au service détecté

```text
search vsftpd
```

La requête interroge la base locale des modules Metasploit liés au démon FTP `vsftpd`. Deux résultats principaux sont retournés :

| Module | Fonction |
| :--- | :--- |
| `vsftpd_232` | Déni de service |
| `vsftpd_234_backdoor` | Exécution de commandes via une porte dérobée |

Le module `vsftpd_234_backdoor` est retenu car il correspond directement à la version `vsftpd 2.3.4` identifiée lors de la cartographie initiale par `nmap -sV` sur le port `21/tcp`.

#### 3. Inspection de la fiche technique du module

```text
info exploit/unix/ftp/vsftpd_234_backdoor
```

Cette commande affiche la documentation technique et les métadonnées du module sélectionné, mettant en évidence les caractéristiques suivantes :

- **`Platform: Unix, Linux`** : systèmes d'exploitation ciblés ;
- **`Arch: cmd`** : exécution reposant sur des commandes système ;
- **`Privileged: Yes`** : l'exploitation vise l'obtention d'un accès privilégié sur la cible ;
- **`Rank: Excellent`** : indice de fiabilité maximal attribué par Metasploit dans les conditions prévues ;
- **`Check supported: Yes`** : présence d'une routine de vérification préalable de la vulnérabilité ;
- **Référence CVE** : **CVE-2011-2523**.

#### 4. Chargement du module dans le contexte actif

```text
use exploit/unix/ftp/vsftpd_234_backdoor
```

Le module est chargé en mémoire active dans la console, ce qui se traduit par une modification immédiate de l'invite de commande :

- **Avant chargement :**
  ```text
  msf >
  ```
- **Après chargement :**
  ```text
  msf exploit(unix/ftp/vsftpd_234_backdoor) >
  ```

Ce changement d'invite confirme que les commandes suivantes s'appliquent désormais au contexte spécifique de ce module.

#### 5. Définition de la machine cible

```text
set RHOSTS 192.168.122.88
```

La variable `RHOSTS` (*Remote Hosts*) désigne l'adresse de la machine distante visée par l'exploit. Dans la topologie du laboratoire :

- **Kali Linux** joue le rôle de machine attaquante ;
- **`192.168.122.88`** désigne **Metasploitable 2**, la machine cible ;
- le port **`21/tcp`** correspond au service FTP exposé.

Cette instruction demeure purement déclarative : aucune connexion d'exploitation n'est encore ouverte vers la cible.

#### 6. Affichage et analyse des options de configuration

```text
show options
```

Cette commande expose l'ensemble des paramètres requis et optionnels, répartis en deux catégories distinctes :

**A. Options du module (*Module options*)**

| Paramètre | Signification | Valeur actuelle |
| :--- | :--- | :--- |
| `RHOSTS` | Adresse IP de la machine cible | `192.168.122.88` |
| `RPORT` | Port TCP distant du service FTP | `21` |

**B. Options de la charge utile (*Payload options*)**

Metasploit associe automatiquement le payload suivant :

```text
cmd/linux/http/x86/meterpreter_reverse_tcp
```

Un **payload** correspond au code ou mécanisme exécuté sur la cible une fois la vulnérabilité exploitée avec succès. Ici, le mécanisme repose sur une **connexion inversée (*reverse TCP*)** :

- la machine cible, une fois sollicitée par l'exploit, initie elle-même une connexion sortante vers la station Kali Linux ;
- Kali Linux reste en écoute sur le port configuré afin de recevoir cette connexion ;
- Metasploit établit alors une session **Meterpreter** interactive.

Les paramètres associés au payload sont les suivants :

| Paramètre | Signification | État / Valeur |
| :--- | :--- | :--- |
| `LHOST` | Adresse IP locale de la machine attaquante (Kali Linux) | *Non défini (vide)* |
| `LPORT` | Port d'écoute sur Kali Linux | `4444` |
| `FETCH_COMMAND` | Méthode utilisée par la cible pour récupérer le payload | Par défaut |
| `FETCH_SRVPORT` | Port du serveur temporaire servant le payload | Par défaut |

> [!attention] Configuration incomplète et logique réseau asymétrique
> Le champ `LHOST` étant encore vide, le payload n'est pas opérationnel. Sur le plan réseau, `RHOSTS` (`192.168.122.88`) désigne l'adresse de Metasploitable 2 contactée par l'exploit, tandis que `LHOST` doit impérativement correspondre à l'adresse IP locale de Kali Linux afin que la cible sache vers quel hôte initier la connexion inversée.

### 5.2. Récapitulatif des commandes exécutées

```text
msfconsole
search vsftpd
info exploit/unix/ftp/vsftpd_234_backdoor
use exploit/unix/ftp/vsftpd_234_backdoor
set RHOSTS 192.168.122.88
show options
```

### 5.3. État d'avancement de la démarche d'intrusion

| Étape | Statut | Description |
| :--- | :--- | :--- |
| **1. Reconnaissance Nmap** | **Effectuée** | Identification des ports ouverts et des versions de services (`nmap -sV`). |
| **2. Recherche Metasploit** | **Effectuée** | Identification du module `exploit/unix/ftp/vsftpd_234_backdoor` (**CVE-2011-2523**). |
| **3. Chargement du module** | **Effectué** | Sélection active du module d'exploitation dans `msfconsole`. |
| **4. Configuration** | **Partielle** | Cible `RHOSTS` définie, paramètres du payload incomplets (`LHOST` manquant). |
| **5. Vérification et exploitation** | **À faire** | Validation préalable et lancement contrôlé de l'exploit. |
| **6. Obtention et analyse d'une session** | **À faire** | Ouverture et inspection de la session Meterpreter résultante. |

### 5.4. Concepts fondamentaux de test d'intrusion

> [!note] Distinction entre Exploit, Payload et Session
> Une démarche rigoureuse de test d'intrusion distingue trois composants complémentaires :
> - **Exploit** : le mécanisme technique qui tire parti d'une vulnérabilité logicielle ou de configuration ;
> - **Payload** : la charge utile exécutée après la réussite de l'exploitation pour produire l'effet recherché (par exemple ouvrir un canal de communication inversé) ;
> - **Session** : le canal d'interaction actif établi avec la machine distante à l'issue de l'exécution du payload.

---

## 6. Plan de durcissement (*Hardening*) priorisé

| Priorité | Horizon | Actions correctives à mener |
| :---: | :--- | :--- |
| **P0** | Immédiat | Couper l'accès réseau externe et bloquer par pare-feu (*deny by default*) les ports critiques : `1524/tcp` (`bindshell`), `21/tcp` (`vsftpd`), `6667/tcp` (`UnrealIRCd`), `139/445` (`Samba`), `512–514/tcp` (`r-services`), `23/tcp` (`Telnet`) et `1099/tcp` (`Java RMI`). |
| **P1** | Court terme | Désinstaller tous les services inutiles ou redondants (`ProFTPD`, `UnrealIRCd`, `telnetd`, `rsh`/`rlogin`, `NFS`/`rpcbind`, `VNC`, `X11` sur TCP). Restreindre les bases de données (`3306`, `5432`) et `AJP13` (`8009`) à l'interface locale `127.0.0.1` et changer l'ensemble des mots de passe par défaut. |
| **P2** | Structurel | Planifier la migration complète hors d'Ubuntu 8.04 LTS (système en fin de vie depuis 2013 ne recevant plus aucun correctif de sécurité) vers une distribution maintenue. Mettre en place une politique de gestion des correctifs, régénérer les clés SSH (`Ed25519`), activer la journalisation centralisée des événements et réaliser des audits périodiques de surface d'attaque. |

---

## 7. Pistes de vérifications observationnelles complémentaires

Dans le cadre d'un compte rendu complet, les trois commandes non destructives suivantes peuvent être exécutées depuis la VM `debian13` pour enrichir les preuves techniques sans altérer le système cible :

- **Vérifier les partages NFS exportés :**
  ```bash
  showmount -e 192.168.122.88
  ```
- **Relever les en-têtes HTTP et la divulgation de versions sur Apache et Tomcat :**
  ```bash
  curl -I http://192.168.122.88
  curl -I http://192.168.122.88:8180
  ```
- **Élargir le balayage à l'ensemble des 65 535 ports TCP (optionnel) :**
  ```bash
  nmap -p- -sV 192.168.122.88
  ```

---

## 8. Conclusion

L'audit réalisé sur la machine cible `192.168.122.88` illustre de manière concrète comment le cumul d'un système non maintenu, de services activés par défaut et d'absences de cloisonnement réseau suffit à exposer intégralement un hôte à la compromission. L'enchaînement méthodologique entre la reconnaissance par `nmap -sV` et la préparation d'exploitation sous Metasploit Framework (`vsftpd_234_backdoor` / **CVE-2011-2523**) met en évidence la rapidité avec laquelle une bannière logicielle vulnérable peut être corrélée à un module d'attaque fiable, tout en soulignant la rigueur requise dans le paramétrage (`RHOSTS`, `LHOST`, distinction exploit/payload/session) avant toute phase de validation. La réduction drastique de la surface d'attaque — par la suppression des services hérités, le chiffrement systématique des flux d'administration, l'isolation des composants internes et le maintien à jour des paquets — demeure le socle indispensable de toute architecture système sécurisée.
