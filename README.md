# GuildOps J1
Node 24. Depuis un clone propre, git switch -c essai J1.2 (ou J1.1, J1.3, J1.4). npm ci puis npm test et npm start. Construire avec docker build -t guildops-si:j1 .
En PowerShell, sans PGHOST la mémoire repart de zéro à chaque arrêt.

    $url='http://localhost:3000/api'
    Invoke-RestMethod "$url/quests/42/validations" -Method Post -ContentType application/json -Body '{"adventurerId":"A7","validationId":"V1"}'
    Invoke-RestMethod "$url/adventurers/A7/balance"

Catalogue accepte la quête 42 et refuse les autres. Le contrat QuestCompleted dans src/catalogue.ts fournit les trois identifiants. Seul src/rewards.ts écrit les crédits. Ne pas lire les tables d’un autre module. Réserver une base vierge par série. Le compteur credits porte sur le joueur entier.
J1.2 Déclarer le Service vers 3000 et la route /api. Faire varier MARKER puis revenir à la première révision.

J1.3 Adapter deploy/app.yaml au contrat avant toute synchronisation (image registre@sha256, Gateway, hôte, PGHOST et références des secrets). Placer dans le périmètre GitOps attribué. La base doit permettre CREATE TABLE. Pour B changer A en B, guildops_a en guildops_b et guildops-a en guildops-b. Observer MARKER dans la lecture, puis restaurer A. Tester PGPORT invalide uniquement dans le lab.
J1.4 Créer deux branches depuis J1.4 avec git branch groupe-a J1.4 et git branch groupe-b J1.4. Utiliser des clones indépendants, une base neuve par groupe et les consignes du cahier.
